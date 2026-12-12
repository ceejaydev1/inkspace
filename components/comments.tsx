"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";

type Comment = {
  id: string;
  parentId: string | null;
  authorName: string;
  body: string;
  createdAt: number;
  edited: boolean;
  deleted: boolean;
  canEdit: boolean;
  canDelete: boolean;
};

const MAX_LENGTH = 1000;

const textButton =
  "text-sm text-ink-soft outline-none transition-colors hover:text-ink focus-visible:text-rust";

async function send(url: string, method: string, data?: object) {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.ok) {
    throw new Error(json?.error ?? "Something went wrong. Try again.");
  }
}

function CommentForm({
  label,
  submitLabel,
  initial = "",
  onSubmit,
  onCancel,
}: {
  label: string;
  submitLabel: string;
  initial?: string;
  onSubmit: (body: string) => Promise<void>;
  onCancel?: () => void;
}) {
  const [body, setBody] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      await onSubmit(body);
      setBody("");
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        aria-label={label}
        placeholder={label}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={MAX_LENGTH}
        rows={3}
        className="w-full resize-y rounded-md border border-rule-strong bg-white px-3.5 py-2.5 text-[15px] leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-rust focus:ring-2 focus:ring-rust/25"
      />
      {error && (
        <p role="alert" className="mt-1 text-sm text-alert">
          {error}
        </p>
      )}
      <div className="mt-2 flex items-center justify-end gap-4">
        <span className="mr-auto text-xs tabular-nums text-ink-muted">
          {body.length}/{MAX_LENGTH}
        </span>
        {onCancel && (
          <button type="button" onClick={onCancel} className={textButton}>
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={busy || !body.trim()}
          className="inline-flex h-9 items-center rounded-md bg-ink px-4 text-sm font-medium text-paper outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2 disabled:opacity-50"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

export function Comments({ articleId }: { articleId: string }) {
  const { user, loading } = useAuth();
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [error, setError] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  const url = `/api/articles/${articleId}/comments`;

  const load = useCallback(async () => {
    try {
      const res = await fetch(url, { cache: "no-store" });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      setComments(json.comments);
      setError("");
    } catch {
      setError("Could not load comments. Refresh to try again.");
    }
  }, [url]);

  // Reload after login or logout, so the buttons match the account
  useEffect(() => {
    if (!loading) load();
  }, [load, loading, user?.uid]);

  async function remove(id: string) {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await send(`${url}/${id}`, "DELETE");
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function renderComment(c: Comment) {
    if (c.deleted) {
      return <p className="text-sm italic text-ink-muted">Comment removed</p>;
    }

    return (
      <div>
        <p className="text-sm">
          <span className="font-medium">{c.authorName}</span>
          <span className="ml-2 text-ink-muted">
            {new Date(c.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
            {c.edited && " (edited)"}
          </span>
        </p>

        {editing === c.id ? (
          <div className="mt-2">
            <CommentForm
              label="Edit your comment"
              submitLabel="Save"
              initial={c.body}
              onCancel={() => setEditing(null)}
              onSubmit={async (body) => {
                await send(`${url}/${c.id}`, "PATCH", { body });
                setEditing(null);
                await load();
              }}
            />
          </div>
        ) : (
          <p className="mt-1 whitespace-pre-wrap break-words text-[15px] leading-relaxed">
            {c.body}
          </p>
        )}

        <div className="mt-2 flex gap-4">
          {user && !c.parentId && (
            <button type="button" onClick={() => setReplyTo(c.id)} className={textButton}>
              Reply
            </button>
          )}
          {c.canEdit && (
            <button type="button" onClick={() => setEditing(c.id)} className={textButton}>
              Edit
            </button>
          )}
          {c.canDelete && (
            <button type="button" onClick={() => remove(c.id)} className={textButton}>
              Delete
            </button>
          )}
        </div>
      </div>
    );
  }

  const repliesTo = (id: string) => comments?.filter((c) => c.parentId === id) ?? [];
  // A removed comment only stays while it still has replies
  const top =
    comments?.filter((c) => !c.parentId && (!c.deleted || repliesTo(c.id).length > 0)) ?? [];
  const total = comments?.filter((c) => !c.deleted).length ?? 0;

  return (
    <section aria-labelledby="comments-title" className="mt-14 border-t border-rule pt-10">
      <h2 id="comments-title" className="font-display text-[26px] font-medium tracking-[-0.02em]">
        Comments{total > 0 && ` (${total})`}
      </h2>

      <div className="mt-5">
        {loading ? null : user ? (
          <CommentForm
            label="Add a comment"
            submitLabel="Post comment"
            onSubmit={async (body) => {
              await send(url, "POST", { body });
              await load();
            }}
          />
        ) : (
          <p className="text-[15px] text-ink-soft">
            <Link href="/login" className="font-medium text-rust underline-offset-4 hover:underline">
              Log in
            </Link>{" "}
            to join the discussion.
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-alert">
          {error}
        </p>
      )}

      {comments === null && !error && <p className="mt-8 text-sm text-ink-muted">Loading</p>}
      {comments && top.length === 0 && (
        <p className="mt-8 text-[15px] text-ink-soft">No comments yet.</p>
      )}

      <ul className="mt-8 divide-y divide-rule">
        {top.map((c) => (
          <li key={c.id} className="py-5">
            {renderComment(c)}

            {(repliesTo(c.id).length > 0 || replyTo === c.id) && (
              <ul className="mt-4 space-y-5 border-l border-rule pl-4 sm:pl-6">
                {repliesTo(c.id).map((r) => (
                  <li key={r.id}>{renderComment(r)}</li>
                ))}
                {replyTo === c.id && user && (
                  <li>
                    <CommentForm
                      label={`Reply to ${c.authorName}`}
                      submitLabel="Post reply"
                      onCancel={() => setReplyTo(null)}
                      onSubmit={async (body) => {
                        await send(url, "POST", { body, parentId: c.id });
                        setReplyTo(null);
                        await load();
                      }}
                    />
                  </li>
                )}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
