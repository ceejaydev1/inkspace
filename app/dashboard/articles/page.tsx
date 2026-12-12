"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { PageHeader, ButtonLink, EmptyState } from "@/components/dashboard-ui";
import { StatusBadge } from "@/components/status-badge";
import { type Article, deleteArticle, listMyArticles } from "@/lib/articles";

export default function ArticlesPage() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<Article[] | null>(null);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    listMyArticles(user.uid)
      .then(setItems)
      .catch((err) => {
        console.error(err);
        setError("Could not load your articles. Refresh the page to try again.");
      });
  }, [user]);

  async function remove(id: string) {
    try {
      await deleteArticle(id);
      setItems((prev) => prev?.filter((a) => a.id !== id) ?? prev);
    } catch (err) {
      console.error(err);
      setError("Could not delete the article. Try again.");
    }
    setConfirmId(null);
  }

  return (
    <>
      <PageHeader
        title="Articles"
        description="Your drafts, submissions, and published work."
        action={<ButtonLink href="/dashboard/articles/new">New article</ButtonLink>}
      />

      <div className="mt-8">
        {error && (
          <p role="alert" className="mb-4 text-sm text-alert">
            {error}
          </p>
        )}

        {authLoading || (items === null && !error) ? (
          <p className="text-sm text-ink-muted">Loading</p>
        ) : items && items.length === 0 ? (
          <EmptyState
            title="No articles yet"
            text="Your drafts, articles in review, and published articles will be listed here."
            action={<ButtonLink href="/dashboard/articles/new">Write an article</ButtonLink>}
          />
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {items?.map((a) => {
              const canDelete = a.status === "draft" || a.status === "rejected";
              return (
                <li
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/articles/${a.id}/edit`}
                      className="block truncate font-medium outline-none hover:text-rust focus-visible:text-rust"
                    >
                      {a.title || "Untitled"}
                    </Link>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {a.updatedAt
                        ? `Updated ${a.updatedAt.toDate().toLocaleDateString("en", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}`
                        : "Saving"}
                      {a.wordCount ? `, ${a.wordCount} words` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <StatusBadge status={a.status} />
                    {canDelete &&
                      (confirmId === a.id ? (
                        <span className="flex items-center gap-3 text-sm">
                          <button
                            type="button"
                            onClick={() => remove(a.id)}
                            className="font-medium text-alert hover:underline"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmId(null)}
                            className="text-ink-soft hover:text-ink"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmId(a.id)}
                          className="text-sm text-ink-soft hover:text-alert"
                        >
                          Delete
                        </button>
                      ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}