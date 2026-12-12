"use client";

import { useEffect, useState } from "react";
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/components/auth-provider";

export function BookmarkButton({
  articleId,
  slug,
  title,
  authorName,
}: {
  articleId: string;
  slug: string;
  title: string;
  authorName: string;
}) {
  const { user, loading } = useAuth();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const uid = user?.uid;

  useEffect(() => {
    if (!uid) {
      setSaved(false);
      return;
    }
    getDoc(doc(db, "bookmarks", `${articleId}_${uid}`))
      .then((snap) => setSaved(snap.exists()))
      .catch(() => {});
  }, [articleId, uid]);

  async function toggle() {
    if (!uid) {
      window.location.assign("/login");
      return;
    }
    if (busy) return;
    setBusy(true);
    setError("");

    const ref = doc(db, "bookmarks", `${articleId}_${uid}`);
    const next = !saved;
    setSaved(next);

    try {
      if (next) {
        await setDoc(ref, {
          articleId,
          userId: uid,
          slug,
          title: title.slice(0, 200),
          authorName: authorName.slice(0, 100),
          createdAt: serverTimestamp(),
        });
      } else {
        await deleteDoc(ref);
      }
    } catch (err) {
      console.error(err);
      setSaved(!next);
      setError("Could not update your saved articles. Try again.");
    }
    setBusy(false);
  }

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        disabled={busy || loading}
        className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2 disabled:opacity-70 ${
          saved
            ? "border-ink bg-ink text-paper"
            : "border-rule-strong text-ink-soft hover:border-ink-muted hover:text-ink"
        }`}
      >
        <svg
          viewBox="0 0 20 20"
          className="size-4"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden
        >
          <path d="M5.5 3.5h9v13L10 13.2 5.5 16.5v-13Z" />
        </svg>
        {saved ? "Saved" : "Save"}
      </button>
      {error && (
        <span role="alert" className="text-xs text-alert">
          {error}
        </span>
      )}
    </div>
  );
}