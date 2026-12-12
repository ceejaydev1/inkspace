import {
  collection,
  doc,
  getCountFromServer,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Article, ArticleStatus } from "@/lib/articles";

// Oldest submissions first, so nothing waits forever.
export async function listPending(): Promise<Article[]> {
  const snap = await getDocs(
    query(collection(db, "articles"), where("status", "==", "pending"))
  );
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Article, "id">),
  }));
  return items.sort(
    (a, b) => (a.updatedAt?.toMillis() ?? 0) - (b.updatedAt?.toMillis() ?? 0)
  );
}

export async function countByStatus(status: ArticleStatus): Promise<number> {
  const snap = await getCountFromServer(
    query(collection(db, "articles"), where("status", "==", status))
  );
  return snap.data().count;
}

export async function approveArticle(id: string, adminUid: string) {
  await updateDoc(doc(db, "articles", id), {
    status: "published",
    publishedAt: serverTimestamp(),
    reviewedBy: adminUid,
    reviewedAt: serverTimestamp(),
    reviewNote: "",
  });
}

export async function requestChanges(
  id: string,
  adminUid: string,
  note: string
) {
  await updateDoc(doc(db, "articles", id), {
    status: "rejected",
    reviewedBy: adminUid,
    reviewedAt: serverTimestamp(),
    reviewNote: note,
  });
}