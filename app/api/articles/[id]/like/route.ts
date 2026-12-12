import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getSessionUser } from "@/lib/auth-server";
import { adminDb } from "@/lib/firebase-admin";

type Ctx = { params: Promise<{ id: string }> };

const ID = /^[A-Za-z0-9]{10,40}$/;
const NO_STORE = { "Cache-Control": "no-store" };

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

// Current like count, and whether the signed-in reader has liked it.
export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!ID.test(id)) return fail("Invalid request.", 400);

  const article = await adminDb.doc(`articles/${id}`).get();
  if (!article.exists || article.get("status") !== "published") {
    return fail("Article not found.", 404);
  }

  const me = await getSessionUser();
  const liked = me
    ? (await adminDb.doc(`likes/${id}_${me.uid}`).get()).exists
    : false;

  return NextResponse.json(
    { ok: true, liked, count: Number(article.get("likesCount") ?? 0) },
    { headers: NO_STORE }
  );
}

// Sets the like on or off. Repeating the same request changes nothing.
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!ID.test(id)) return fail("Invalid request.", 400);

  const me = await getSessionUser();
  if (!me) return fail("Log in to like articles.", 401);

  if (!req.headers.get("content-type")?.includes("application/json")) {
    return fail("Invalid request.", 400);
  }

  let want: unknown;
  try {
    want = (await req.json()).liked;
  } catch {
    return fail("Invalid request.", 400);
  }
  if (typeof want !== "boolean") return fail("Invalid request.", 400);

  const articleRef = adminDb.doc(`articles/${id}`);
  const likeRef = adminDb.doc(`likes/${id}_${me.uid}`);

  try {
    const count = await adminDb.runTransaction(async (tx) => {
      const article = await tx.get(articleRef);
      if (!article.exists || article.get("status") !== "published") return null;
      const like = await tx.get(likeRef);

      let n = Number(article.get("likesCount") ?? 0);
      if (want && !like.exists) {
        tx.set(likeRef, {
          articleId: id,
          userId: me.uid,
          createdAt: FieldValue.serverTimestamp(),
        });
        tx.update(articleRef, { likesCount: FieldValue.increment(1) });
        n += 1;
      } else if (!want && like.exists) {
        tx.delete(likeRef);
        tx.update(articleRef, { likesCount: FieldValue.increment(-1) });
        n = Math.max(0, n - 1);
      }
      return n;
    });

    if (count === null) return fail("Article not found.", 404);
    return NextResponse.json(
      { ok: true, liked: want, count },
      { headers: NO_STORE }
    );
  } catch (err) {
    console.error("LIKE ERROR:", err);
    return fail("Could not update your like. Try again.", 500);
  }
}