"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { ArticleViewer } from "@/components/article-viewer";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState, ButtonLink } from "@/components/dashboard-ui";
import { type Article, getArticle } from "@/lib/articles";
import { approveArticle, requestChanges } from "@/lib/review";

export default function ReviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [article, setArticle] = useState<Article | null | undefined>(undefined);
  const [mode, setMode] = useState<"approve" | "changes" | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getArticle(id)
      .then(setArticle)
      .catch(() => setArticle(null));
  }, [id]);

  async function approve() {
    if (!user) return;
    setBusy(true);
    setError("");
    try {
      await approveArticle(id, user.uid);
      router.push("/admin/queue");
    } catch (err) {
      console.error(err);
      setError("Could not publish the article. Try again.");
      setBusy(false);
    }
  }

  async function sendBack() {
    if (!user) return;
    if (note.trim().length < 5) {
      setError("Tell the author what to change, in at least a few words.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await requestChanges(id, user.uid, note.trim());
      router.push("/admin/queue");
    } catch (err) {
      console.error(err);
      setError("Could not send the article back. Try again.");
      setBusy(false);
    }
  }

  if (article === undefined) {
    return <p className="text-sm text-ink-muted">Loading</p>;
  }

  if (article === null) {
    return (
      <EmptyState
        title="Article not found"
        text="It may have been deleted."
        action={
          <ButtonLink href="/admin/queue" variant="secondary">
            Back to the queue
          </ButtonLink>
        }
      />
    );
  }

  const reviewable = article.status === "pending";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/queue"
          className="text-sm text-ink-soft transition-colors hover:text-ink"
        >
          Back to the queue
        </Link>
        <StatusBadge status={article.status} />
      </div>

      {!reviewable && (
        <p className="mt-4 rounded-md border border-rule-strong px-4 py-3 text-sm text-ink-soft">
          This article is no longer waiting for review.
        </p>
      )}

      <h1 className="mt-8 font-display text-[34px] font-medium leading-[1.1] tracking-[-0.03em] sm:text-[44px]">
        {article.title || "Untitled"}
      </h1>
      {article.excerpt && (
        <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">
          {article.excerpt}
        </p>
      )}
      <p className="mt-4 text-sm text-ink-muted">
        By {article.authorName}, {article.wordCount} words, {article.readingTime}{" "}
        min read
      </p>

      <div className="mt-8 border-t border-rule pt-8 pb-40">
        <ArticleViewer content={article.content} />
      </div>

      {reviewable && (
        <div className="fixed bottom-0 left-0 right-0 z-[5] border-t border-rule bg-paper lg:left-64">
          <div className="mx-auto max-w-3xl px-4 py-3 sm:px-8">
            {error && (
              <p role="alert" className="mb-2 text-sm text-alert">
                {error}
              </p>
            )}

            {mode === "changes" ? (
              <div className="space-y-2">
                <label htmlFor="note" className="text-sm font-medium">
                  What should the author change?
                </label>
                <textarea
                  id="note"
                  autoFocus
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={500}
                  rows={3}
                  className="w-full rounded-md border border-rule-strong bg-white px-3 py-2 text-[15px] outline-none focus:border-rust focus:ring-2 focus:ring-rust/25"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={sendBack}
                    disabled={busy}
                    className="h-10 rounded-md bg-ink px-4 text-sm font-medium text-paper outline-none hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 disabled:opacity-60"
                  >
                    {busy ? "Sending" : "Send back to author"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode(null);
                      setError("");
                    }}
                    className="h-10 rounded-md px-3 text-sm font-medium text-ink-soft hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : mode === "approve" ? (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-ink-soft">
                  Publish this article so everyone can read it?
                </p>
                <button
                  type="button"
                  onClick={approve}
                  disabled={busy}
                  className="h-10 rounded-md bg-ink px-4 text-sm font-medium text-paper outline-none hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 disabled:opacity-60"
                >
                  {busy ? "Publishing" : "Yes, publish"}
                </button>
                <button
                  type="button"
                  onClick={() => setMode(null)}
                  className="h-10 rounded-md px-3 text-sm font-medium text-ink-soft hover:text-ink"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode("approve")}
                  className="h-10 rounded-md bg-ink px-4 text-sm font-medium text-paper outline-none hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40"
                >
                  Approve and publish
                </button>
                <button
                  type="button"
                  onClick={() => setMode("changes")}
                  className="h-10 rounded-md border border-rule-strong px-4 text-sm font-medium outline-none hover:border-ink-muted focus-visible:ring-2 focus-visible:ring-rust/40"
                >
                  Request changes
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}