import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { adminDb } from "@/lib/firebase-admin";

const NO_STORE = { "Cache-Control": "no-store" };

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });
}

// The newest comments across all articles, for admins only
export async function GET() {
  const me = await getSessionUser();
  if (!me) return fail("Log in again.", 401);
  if (me.role !== "admin") return fail("Admins only.", 403);

  try {
    const snap = await adminDb.collectionGroup("comments").limit(500).get();

    const docs = snap.docs
      .filter((d) => d.get("deleted") !== true)
      .sort(
        (a, b) =>
          (b.get("createdAt")?.toMillis?.() ?? 0) -
          (a.get("createdAt")?.toMillis?.() ?? 0)
      )
      .slice(0, 100);

    // Look up each article once, for its title and link
    const refs = new Map(
      docs.map((d) => {
        const article = d.ref.parent.parent!;
        return [article.id, article] as const;
      })
    );
    const articles = refs.size ? await adminDb.getAll(...refs.values()) : [];
    const byId = new Map(articles.filter((a) => a.exists).map((a) => [a.id, a]));

    const comments = docs.flatMap((d) => {
      const article = byId.get(d.ref.parent.parent!.id);
      if (!article) return []; // the article was deleted
      return {
        id: d.id,
        articleId: article.id,
        articleTitle: (article.get("title") as string) ?? "Untitled",
        articleSlug: (article.get("slug") as string) ?? "",
        published: article.get("status") === "published",
        authorName: (d.get("authorName") as string) ?? "Reader",
        body: (d.get("body") as string) ?? "",
        isReply: !!d.get("parentId"),
        createdAt: d.get("createdAt")?.toMillis?.() ?? 0,
      };
    });

    return NextResponse.json({ ok: true, comments }, { headers: NO_STORE });
  } catch (err) {
    console.error("ADMIN COMMENTS ERROR:", err);
    return fail("Could not load comments.", 500);
  }
}