import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { slugify } from "@/lib/slug";

export type ArticleStatus = "draft" | "pending" | "published" | "rejected";

export type Article = {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // the editor document, stored as a JSON string
  contentHtml: string;
  categorySlug?: string;
  categoryName?: string;
  tags?: string[];
  status: ArticleStatus;
  readingTime: number;
  wordCount: number;
  reviewNote?: string;
  updatedAt?: Timestamp | null;
};

export type Draft = {
  title: string;
  excerpt: string;
  content: string;
  contentHtml: string;
  wordCount: number;
  categorySlug: string;
  categoryName: string;
  tags: string[];
};

export function countWords(text: string) {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

export function readingTime(words: number) {
  return Math.max(1, Math.ceil(words / 200));
}

// The article id suffix keeps every slug unique.
function makeSlug(title: string, id: string) {
  return `${slugify(title).slice(0, 60) || "untitled"}-${id.slice(0, 6).toLowerCase()}`;
}

export function newArticleId() {
  return doc(collection(db, "articles")).id;
}

export async function createArticle(
  id: string,
  author: { uid: string; name: string },
  d: Draft
) {
  await setDoc(doc(db, "articles", id), {
    authorId: author.uid,
    authorName: author.name,
    title: d.title,
    slug: makeSlug(d.title, id),
    excerpt: d.excerpt,
    content: d.content,
    contentHtml: d.contentHtml,
    categorySlug: d.categorySlug,
    categoryName: d.categoryName,
    tags: d.tags,
    status: "draft",
    seoTitle: "",
    seoDescription: "",
    readingTime: readingTime(d.wordCount),
    wordCount: d.wordCount,
    publishedAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateArticle(
  id: string,
  d: Draft,
  status?: ArticleStatus
) {
  await updateDoc(doc(db, "articles", id), {
    title: d.title,
    slug: makeSlug(d.title, id),
    excerpt: d.excerpt,
    content: d.content,
    contentHtml: d.contentHtml,
    categorySlug: d.categorySlug,
    categoryName: d.categoryName,
    tags: d.tags,
    readingTime: readingTime(d.wordCount),
    wordCount: d.wordCount,
    updatedAt: serverTimestamp(),
    ...(status ? { status } : {}),
  });
}

export async function setArticleStatus(id: string, status: ArticleStatus) {
  await updateDoc(doc(db, "articles", id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function getArticle(id: string): Promise<Article | null> {
  const snap = await getDoc(doc(db, "articles", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Article, "id">) };
}

export async function listMyArticles(uid: string): Promise<Article[]> {
  const snap = await getDocs(
    query(collection(db, "articles"), where("authorId", "==", uid))
  );
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Article, "id">),
  }));
  return items.sort(
    (a, b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0)
  );
}

export async function deleteArticle(id: string) {
  await deleteDoc(doc(db, "articles", id));
}