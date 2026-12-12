import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getSessionUser } from "@/lib/auth-server";
import { adminDb } from "@/lib/firebase-admin";

type Ctx = { params: Promise<{ id: string; commentId: string }> };

const ID = /^[A-Za-z0-9]{10,40}$/;
const MAX_LENGTH = 1000;

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

// Edit: only the person who wrote it
export async function PATCH(req: Request, { params }: Ctx) {
  const { id, commentId } = await params;
  if (!ID.test(id) || !ID.test(commentId)) return fail("Invalid request.", 400);

  const me = await getSessionUser();
  if (!me) return fail("Log in again to edit.", 401);

  if (!req.headers.get("content-type")?.includes("application/json")) {
    return fail("Invalid request.", 400);
  }

  let text: unknown;
  try {
    text = (await req.json()).body;
  } catch {
    return fail("Invalid request.", 400);
  }

  const body = typeof text === "string" ? text.trim() : "";
  if (!body) return fail("Write a comment first.", 400);
  if (body.length > MAX_LENGTH) {
    return fail(`Keep it under ${MAX_LENGTH} characters.`, 400);
  }

  try {
    const ref = adminDb.doc(`articles/${id}/comments/${commentId}`);
    const comment = await ref.get();
    if (!comment.exists || comment.get("deleted")) {
      return fail("Comment not found.", 404);
    }
    if (comment.get("userId") !== me.uid) {
      return fail("You can only edit your own comments.", 403);
    }

    await ref.update({ body, editedAt: FieldValue.serverTimestamp() });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("COMMENT ERROR:", err);
    return fail("Could not save your edit. Try again.", 500);
  }
}

// Delete: the writer, the article's author, or an admin
export async function DELETE(_req: Request, { params }: Ctx) {
  const { id, commentId } = await params;
  if (!ID.test(id) || !ID.test(commentId)) return fail("Invalid request.", 400);

  const me = await getSessionUser();
  if (!me) return fail("Log in again to delete.", 401);

  try {
    const articleRef = adminDb.doc(`articles/${id}`);
    const comments = articleRef.collection("comments");
    const ref = comments.doc(commentId);
    const [article, comment] = await Promise.all([articleRef.get(), ref.get()]);

    if (!article.exists || !comment.exists) {
      return fail("Comment not found.", 404);
    }

    const allowed =
      me.role === "admin" ||
      me.uid === article.get("authorId") ||
      me.uid === comment.get("userId");
    if (!allowed) return fail("You can't delete this comment.", 403);

    const replies = await comments.where("parentId", "==", commentId).limit(1).get();

    if (replies.empty) {
      await ref.delete();
    } else {
      // Keep a placeholder so the replies still make sense
      await ref.update({ deleted: true, body: "", authorName: "" });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("COMMENT ERROR:", err);
    return fail("Could not delete the comment. Try again.", 500);
  }
}