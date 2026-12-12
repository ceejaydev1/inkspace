"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";

export function LikeButton({
  articleId,
  initialCount,
}: {
  articleId: string;
  initialCount: number;
}) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Get the live count and whether this reader already liked the article.
  useEffect(() => {
    fetch(`/api/articles/${articleId}/like`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          setLiked(Boolean(d.liked));
          setCount(Number(d.count));
        }
      })
      .catch(() => {});
  }, [articleId, user?.uid]);

  async function toggle() {
    if (!user) {
      window.location.assign("/login");
      return;
    }
    if (busy) return;
    setBusy(true);
    setError("");

    const next = !liked;
    setLiked(next);
    setCount((c) => Math.max(0, c + (next ? 1 : -1)));

    try {
      const res = await fetch(`/api/articles/${articleId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liked: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(
          res.status === 401
            ? "Log in again to like articles."
            : "Could not update your like. Try again."
        );
      }
      setLiked(Boolean(data.liked));
      setCount(Number(data.count));
    } catch (err) {
      setLiked(!next);
      setCount((c) => Math.max(0, c + (next ? -1 : 1)));
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
    setBusy(false);
  }

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={liked}
        disabled={busy}
        className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2 disabled:opacity-70 ${
          liked
            ? "border-ink bg-ink text-paper"
            : "border-rule-strong text-ink-soft hover:border-ink-muted hover:text-ink"
        }`}
      >
        <svg
          viewBox="0 0 20 20"
          className="size-4"
          fill={liked ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden
        >
          <path d="M10 17s-6.5-4.1-6.5-8.6A3.6 3.6 0 0 1 10 6.6a3.6 3.6 0 0 1 6.5 1.8C16.5 12.9 10 17 10 17Z" />
        </svg>
        {liked ? "Liked" : "Like"}
        <span className="tabular-nums">{count}</span>
      </button>
      {error && (
        <span role="alert" className="text-xs text-alert">
          {error}
        </span>
      )}
    </div>
  );
}