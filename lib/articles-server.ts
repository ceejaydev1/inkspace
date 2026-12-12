import { cache } from "react";
import { adminDb } from "@/lib/firebase-admin";

export type ArticleSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  authorName: string;
  readingTime: number;
  publishedAt: number;
};

export type PublicArticle = ArticleSummary & {
  content: string;
  wordCount: number;
  seoTitle: string;
  seoDescription: string;
};

function ms(value: unknown): number {
  const t = value as { toMillis?: () => number } | null | undefined;
  return t?.toMillis?.() ?? 0;
}

export async function getPublishedArticles(
  limit = 20
): Promise<ArticleSummary[]> {
  try {
    const snap = await adminDb
      .collection("articles")
      .where("status", "==", "published")
      .orderBy("publishedAt", "desc")
      .limit(limit)
      .select("slug", "title", "excerpt", "authorName", "readingTime", "publishedAt")
      .get();

    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        slug: x.slug ?? "",
        title: x.title ?? "",
        excerpt: x.excerpt ?? "",
        authorName: x.authorName ?? "",
        readingTime: x.readingTime ?? 1,
        publishedAt: ms(x.publishedAt),
      };
    });
  } catch (err) {
    console.error("Could not load articles:", err);
    return [];
  }
}

export const getArticleBySlug = cache(
  async (slug: string): Promise<PublicArticle | null> => {
    try {
      const snap = await adminDb
        .collection("articles")
        .where("slug", "==", slug)
        .where("status", "==", "published")
        .limit(1)
        .get();

      if (snap.empty) return null;
      const d = snap.docs[0];
      const x = d.data();
      return {
        id: d.id,
        slug: x.slug ?? "",
        title: x.title ?? "",
        excerpt: x.excerpt ?? "",
        authorName: x.authorName ?? "",
        readingTime: x.readingTime ?? 1,
        publishedAt: ms(x.publishedAt),
        content: x.content ?? "",
        wordCount: x.wordCount ?? 0,
        seoTitle: x.seoTitle ?? "",
        seoDescription: x.seoDescription ?? "",
      };
    } catch (err) {
      console.error("Could not load article:", err);
      return null;
    }
  }
);