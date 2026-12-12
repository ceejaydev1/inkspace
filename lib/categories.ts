import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { slugify } from "@/lib/slug";

export type Category = { slug: string; name: string; description: string };

export async function listCategories(): Promise<Category[]> {
  const snap = await getDocs(
    query(collection(db, "categories"), orderBy("name"))
  );
  return snap.docs.map((d) => ({
    slug: d.id,
    name: (d.get("name") as string) ?? d.id,
    description: (d.get("description") as string) ?? "",
  }));
}

export async function createCategory(name: string, description: string) {
  const slug = slugify(name);
  if (!slug) throw new Error("invalid-name");
  await setDoc(doc(db, "categories", slug), {
    name: name.trim(),
    slug,
    description: description.trim(),
    createdAt: serverTimestamp(),
  });
  return slug;
}

// A category that still has articles cannot be deleted.
export async function deleteCategory(
  slug: string
): Promise<{ deleted: boolean; inUse: number }> {
  const snap = await getCountFromServer(
    query(collection(db, "articles"), where("categorySlug", "==", slug))
  );
  const inUse = snap.data().count;
  if (inUse > 0) return { deleted: false, inUse };
  await deleteDoc(doc(db, "categories", slug));
  return { deleted: true, inUse: 0 };
}