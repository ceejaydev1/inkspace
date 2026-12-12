"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/components/auth-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

type Saved = {
  id: string;
  slug: string;
  title: string;
  authorName: string;
  createdAt: number;
};

export default function SavedPage() {
  const { user, loading } = useAuth();
  const [items, setItems] = useState<Saved[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading || !user) return;
    getDocs(query(collection(db, "bookmarks"), where("userId", "==", user.uid)))
      .then((snap) => {
        const list: Saved[] = snap.docs.map((d) => ({
          id: d.id,
          slug: d.get("slug") ?? "",
          title: d.get("title") ?? "Untitled",
          authorName: d.get("authorName") ?? "",
          createdAt: d.get("createdAt")?.toMillis?.() ?? 0,
        }));
        setItems(list.sort((a, b) => b.createdAt - a.createdAt));
      })
      .catch((err) => {
        console.error(err);
        setError("Could not load your saved articles. Refresh to try again.");
      });
  }, [user, loading]);

  async function remove(id: string) {
    try {
      await deleteDoc(doc(db, "bookmarks", id));
      setItems((prev) => prev?.filter((i) => i.id !== id) ?? prev);
    } catch (err) {
      console.error(err);
      setError("Could not remove the article. Try again.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-14">
          <h1 className="font-display text-[34px] font-medium leading-tight tracking-[-0.03em] sm:text-[44px]">
            Saved articles
          </h1>
          <p className="mt-2 text-[17px] text-ink-soft">
            Articles you saved to read later.
          </p>

          <div className="mt-8">
            {error && (
              <p role="alert" className="mb-4 text-sm text-alert">
                {error}
              </p>
            )}

            {loading ? (
              <p className="text-sm text-ink-muted">Loading</p>
            ) : !user ? (
              <div className="border border-dashed border-rule-strong px-6 py-14 text-center">
                <p className="font-medium">Log in to see your saved articles</p>
                <Link
                  href="/login"
                  className="mt-5 inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-medium text-paper hover:bg-black"
                >
                  Log in
                </Link>
              </div>
            ) : items === null && !error ? (
              <p className="text-sm text-ink-muted">Loading</p>
            ) : items && items.length === 0 ? (
              <div className="border border-dashed border-rule-strong px-6 py-14 text-center">
                <p className="font-medium">Nothing saved yet</p>
                <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-soft">
                  Use Save on any article to keep it here.
                </p>
                <Link
                  href="/articles"
                  className="mt-5 inline-flex h-10 items-center rounded-md border border-rule-strong px-4 text-sm font-medium hover:border-ink-muted"
                >
                  Browse articles
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-rule border-y border-rule">
                {items?.map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/articles/${a.slug}`}
                        className="block truncate font-display text-[20px] font-medium tracking-[-0.02em] outline-none hover:text-rust focus-visible:text-rust"
                      >
                        {a.title}
                      </Link>
                      {a.authorName && (
                        <p className="mt-0.5 text-sm text-ink-muted">
                          By {a.authorName}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(a.id)}
                      className="text-sm text-ink-soft hover:text-alert"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}