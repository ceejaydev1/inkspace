import { cache } from "react";
import type { DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";

export type Category = { slug: string; name: string; description: string };

export type ArticleSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  authorId: string;
  authorName: string;
  readingTime: number;
  publishedAt: number;
  categorySlug: string;
  categoryName: string;
  tags: string[];
};

export type PublicArticle = ArticleSummary & {
  content: string;
  wordCount: number;
  seoTitle: string;
  seoDescription: string;
  likesCount: number;
};

function ms(value: unknown): number {
  const t = value as { toMillis?: () => number } | null | undefined;
  return t?.toMillis?.() ?? 0;
}

function toSummary(id: string, x: DocumentData): ArticleSummary {
  return {
    id,
    slug: x.slug ?? "",
    title: x.title ?? "",
    excerpt: x.excerpt ?? "",
    authorId: x.authorId ?? "",
    authorName: x.authorName ?? "",
    readingTime: x.readingTime ?? 1,
    publishedAt: ms(x.publishedAt),
    categorySlug: x.categorySlug ?? "",
    categoryName: x.categoryName ?? "",
    tags: Array.isArray(x.tags)
      ? x.tags.filter((t: unknown): t is string => typeof t === "string")
      : [],
  };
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
      .select(
        "slug",
        "title",
        "excerpt",
        "authorId",
        "authorName",
        "readingTime",
        "publishedAt",
        "categorySlug",
        "categoryName",
        "tags"
      )
      .get();
    return snap.docs.map((d) => toSummary(d.id, d.data()));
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
        ...toSummary(d.id, x),
        content: x.content ?? "",
        wordCount: x.wordCount ?? 0,
        seoTitle: x.seoTitle ?? "",
        seoDescription: x.seoDescription ?? "",
        likesCount: Number(x.likesCount ?? 0),
      };
    } catch (err) {
      console.error("Could not load article:", err);
      return null;
    }
  }
);

export const getCategories = cache(async (): Promise<Category[]> => {
  try {
    const snap = await adminDb.collection("categories").orderBy("name").get();
    return snap.docs.map((d) => ({
      slug: d.id,
      name: (d.get("name") as string) ?? d.id,
      description: (d.get("description") as string) ?? "",
    }));
  } catch (err) {
    console.error("Could not load categories:", err);
    return [];
  }
});

export const getCategory = cache(
  async (slug: string): Promise<Category | null> => {
    if (!/^[a-z0-9-]{1,60}$/.test(slug)) return null;
    try {
      const d = await adminDb.collection("categories").doc(slug).get();
      if (!d.exists) return null;
      return {
        slug: d.id,
        name: (d.get("name") as string) ?? d.id,
        description: (d.get("description") as string) ?? "",
      };
    } catch (err) {
      console.error("Could not load category:", err);
      return null;
    }
  }
);

// Category, tag and search pages look through the 300 newest published articles.
const POOL = 300;

export async function getArticlesByCategory(slug: string) {
  const all = await getPublishedArticles(POOL);
  return all.filter((a) => a.categorySlug === slug);
}

export async function getArticlesByTag(tag: string) {
  const all = await getPublishedArticles(POOL);
  return all.filter((a) => a.tags.includes(tag));
}

export async function searchArticles(q: string) {
  const terms = q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6);
  if (terms.length === 0) return [];

  const all = await getPublishedArticles(POOL);
  const scored: { a: ArticleSummary; score: number }[] = [];

  for (const a of all) {
    const title = a.title.toLowerCase();
    const rest = [a.excerpt, a.authorName, a.categoryName, ...a.tags]
      .join(" ")
      .toLowerCase();
    let score = 0;
    let matchesAll = true;
    for (const t of terms) {
      if (title.includes(t)) score += 3;
      else if (rest.includes(t)) score += 1;
      else {
        matchesAll = false;
        break;
      }
    }
    if (matchesAll) scored.push({ a, score });
  }

  return scored
    .sort((x, y) => y.score - x.score || y.a.publishedAt - x.a.publishedAt)
    .map((x) => x.a);
}

export type Author = {
  id: string;
  name: string;
  bio: string;
  role: "author" | "admin";
};

const UID = /^[A-Za-z0-9]{6,128}$/;

function toAuthor(d: FirebaseFirestore.DocumentSnapshot): Author | null {
  if (!d.exists || d.get("status") === "deactivated") return null;
  const role = d.get("role");
  if (role !== "author" && role !== "admin") return null;
  return {
    id: d.id,
    name: String(d.get("displayName") || "Author"),
    bio: String(d.get("bio") ?? ""),
    role,
  };
}

export const getAuthor = cache(async (id: string): Promise<Author | null> => {
  if (!UID.test(id)) return null;
  try {
    return toAuthor(await adminDb.doc(`users/${id}`).get());
  } catch (err) {
    console.error("Could not load author:", err);
    return null;
  }
});

export async function getArticlesByAuthor(id: string): Promise<ArticleSummary[]> {
  if (!UID.test(id)) return [];
  try {
    const snap = await adminDb
      .collection("articles")
      .where("authorId", "==", id)
      .where("status", "==", "published")
      .limit(200)
      .get();
    return snap.docs
      .map((d) => toSummary(d.id, d.data()))
      .sort((a, b) => b.publishedAt - a.publishedAt);
  } catch (err) {
    console.error("Could not load author articles:", err);
    return [];
  }
}

// Authors who have at least one published article, most articles first.
export async function getAuthors(): Promise<(Author & { articleCount: number })[]> {
  const all = await getPublishedArticles(POOL);
  const counts = new Map<string, number>();
  for (const a of all) {
    if (a.authorId) counts.set(a.authorId, (counts.get(a.authorId) ?? 0) + 1);
  }
  const ids = [...counts.keys()].filter((id) => UID.test(id)).slice(0, 60);
  if (ids.length === 0) return [];

  try {
    const docs = await adminDb.getAll(...ids.map((id) => adminDb.doc(`users/${id}`)));
    return docs
      .flatMap((d) => {
        const author = toAuthor(d);
        return author ? [{ ...author, articleCount: counts.get(d.id) ?? 0 }] : [];
      })
      .sort((a, b) => b.articleCount - a.articleCount);
  } catch (err) {
    console.error("Could not load authors:", err);
    return [];
  }
}