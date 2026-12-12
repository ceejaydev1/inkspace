import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getSessionUser } from "@/lib/auth-server";
import { adminDb } from "@/lib/firebase-admin";

type Ctx = { params: Promise<{ id: string }> };

const ID = /^[A-Za-z0-9]{10,40}$/;
const NO_STORE = { "Cache-Control": "no-store" };
const MAX_LENGTH = 1000;
const COOLDOWN_MS = 10_000;

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

async function publishedArticle(id: string) {
  if (!ID.test(id)) return null;
  const snap = await adminDb.doc(`articles/${id}`).get();
  return snap.exists && snap.get("status") === "published" ? snap : null;
}

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;

  try {
    const article = await publishedArticle(id);
    if (!article) return fail("Article not found.", 404);

    const me = await getSessionUser();
    const moderator =
      !!me && (me.role === "admin" || me.uid === article.get("authorId"));

    const snap = await article.ref
      .collection("comments")
      .orderBy("createdAt", "asc")
      .limit(500)
      .get();

    // User ids stay on the server. The browser only gets what it may do.
    const comments = snap.docs.map((d) => {
      const deleted = d.get("deleted") === true;
      const mine = !!me && d.get("userId") === me.uid;
      return {
        id: d.id,
        parentId: (d.get("parentId") as string | null) ?? null,
        authorName: deleted ? "" : ((d.get("authorName") as string) ?? "Reader"),
        body: deleted ? "" : ((d.get("body") as string) ?? ""),
        createdAt: d.get("createdAt")?.toMillis?.() ?? 0,
        edited: !!d.get("editedAt"),
        deleted,
        canEdit: !deleted && mine,
        canDelete: !deleted && (mine || moderator),
      };
    });

    return NextResponse.json({ ok: true, comments }, { headers: NO_STORE });
  } catch (err) {
    console.error("COMMENT ERROR:", err);
    return fail("Could not load comments.", 500);
  }
}

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;

  const me = await getSessionUser();
  if (!me) return fail("Log in again to comment.", 401);

  if (!req.headers.get("content-type")?.includes("application/json")) {
    return fail("Invalid request.", 400);
  }

  let text: unknown;
  let parentId: unknown;
  try {
    ({ body: text, parentId = null } = await req.json());
  } catch {
    return fail("Invalid request.", 400);
  }

  const body = typeof text === "string" ? text.trim() : "";
  if (!body) return fail("Write a comment first.", 400);
  if (body.length > MAX_LENGTH) {
    return fail(`Keep it under ${MAX_LENGTH} characters.`, 400);
  }
  if (
    parentId !== null &&
    (typeof parentId !== "string" || !/^[A-Za-z0-9]{10,40}$/.test(parentId))
  ) {
    return fail("Invalid request.", 400);
  }

  try {
    const article = await publishedArticle(id);
    if (!article) return fail("Article not found.", 404);

    const comments = article.ref.collection("comments");
    const userRef = adminDb.doc(`users/${me.uid}`);
    const commentRef = comments.doc();

    const problem = await adminDb.runTransaction(async (tx) => {
      const user = await tx.get(userRef);
      const parent = parentId ? await tx.get(comments.doc(parentId)) : null;

      if (user.get("status") === "deactivated") {
        return "Your account can't comment.";
      }
      // Replies go one level deep only
      if (parent && (!parent.exists || parent.get("parentId") || parent.get("deleted"))) {
        return "That comment can't be replied to.";
      }
      const last = user.get("lastCommentAt")?.toMillis?.() ?? 0;
      if (Date.now() - last < COOLDOWN_MS) {
        return "Wait a few seconds before commenting again.";
      }

      tx.set(commentRef, {
        userId: me.uid,
        authorName: String(user.get("displayName") ?? "Reader").slice(0, 100),
        body,
        parentId,
        deleted: false,
        createdAt: FieldValue.serverTimestamp(),
        editedAt: null,
      });
      tx.set(userRef, { lastCommentAt: FieldValue.serverTimestamp() }, { merge: true });
      return null;
    });

    if (problem) return fail(problem, 400);
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  } catch (err) {
    console.error("COMMENT ERROR:", err);
    return fail("Could not post your comment. Try again.", 500);
  }
}