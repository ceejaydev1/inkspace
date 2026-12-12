"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader, EmptyState } from "@/components/dashboard-ui";
import type { Article } from "@/lib/articles";
import { listPending } from "@/lib/review";

export default function QueuePage() {
  const [items, setItems] = useState<Article[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    listPending()
      .then(setItems)
      .catch((err) => {
        console.error(err);
        setError("Could not load the queue. Refresh the page to try again.");
      });
  }, []);

  return (
    <>
      <PageHeader
        title="Approval queue"
        description="Articles submitted by authors, waiting for a decision."
      />

      <div className="mt-8">
        {error ? (
          <p role="alert" className="text-sm text-alert">
            {error}
          </p>
        ) : items === null ? (
          <p className="text-sm text-ink-muted">Loading</p>
        ) : items.length === 0 ? (
          <EmptyState
            title="The queue is empty"
            text="When an author submits an article, it will appear here to approve or send back."
          />
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {items.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/admin/queue/${a.id}`}
                  className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 outline-none transition-colors hover:text-rust focus-visible:text-rust"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {a.title || "Untitled"}
                    </p>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      By {a.authorName}, {a.wordCount} words
                    </p>
                  </div>
                  <p className="text-sm text-ink-muted">
                    Submitted{" "}
                    {a.updatedAt
                      ? a.updatedAt.toDate().toLocaleDateString("en", {
                          month: "short",
                          day: "numeric",
                        })
                      : ""}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}