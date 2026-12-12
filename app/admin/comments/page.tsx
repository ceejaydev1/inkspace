"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader, EmptyState } from "@/components/dashboard-ui";

type Row = {
  id: string;
  articleId: string;
  articleTitle: string;
  articleSlug: string;
  published: boolean;
  authorName: string;
  body: string;
  isReply: boolean;
  createdAt: number;
};

export default function AdminCommentsPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/comments", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (!json.ok) throw new Error(json.error);
        setRows(json.comments);
      })
      .catch(() => setError("Could not load comments. Refresh to try again."));
  }, []);

  async function remove(row: Row) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/articles/${row.articleId}/comments/${row.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setRows((prev) => prev?.filter((r) => r.id !== row.id) ?? prev);
      setConfirmId(null);
    } catch {
      setError("Could not delete the comment. Try again.");
    }
    setBusy(false);
  }

  return (
    <>
      <PageHeader
        title="Comments"
        description="The newest comments across all articles. Delete anything that breaks the rules."
      />

      <div className="mt-8">
        {error && (
          <p role="alert" className="mb-4 text-sm text-alert">
            {error}
          </p>
        )}

        {rows === null ? (
          !error && <p className="text-sm text-ink-muted">Loading</p>
        ) : rows.length === 0 ? (
          <EmptyState title="No comments yet" text="New comments will show up here." />
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {rows.map((row) => (
              <li key={row.id} className="py-5">
                <p className="text-sm text-ink-muted">
                  <span className="font-medium text-ink">{row.authorName}</span>{" "}
                  {row.isReply ? "replied on" : "commented on"}{" "}
                  {row.published ? (
                    <Link
                      href={`/articles/${row.articleSlug}`}
                      className="text-rust underline-offset-4 hover:underline"
                    >
                      {row.articleTitle}
                    </Link>
                  ) : (
                    <span>{row.articleTitle} (unpublished)</span>
                  )}
                  , {new Date(row.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <p className="mt-1.5 whitespace-pre-wrap break-words text-[15px] leading-relaxed">
                  {row.body}
                </p>

                <div className="mt-2 flex gap-4 text-sm">
                  {confirmId === row.id ? (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => remove(row)}
                        className="font-medium text-alert disabled:opacity-50"
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className="text-ink-soft hover:text-ink"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(row.id)}
                      className="text-ink-soft hover:text-alert"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}