"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import { useAuth } from "@/components/auth-provider";
import { Toolbar } from "@/components/editor/toolbar";
import { StatusBadge } from "@/components/status-badge";
import {
  type Article,
  type ArticleStatus,
  type Draft,
  countWords,
  createArticle,
  newArticleId,
  readingTime,
  setArticleStatus,
  updateArticle,
} from "@/lib/articles";

type SaveState = "saved" | "saving" | "unsaved" | "error";

const saveLabel: Record<SaveState, string> = {
  saved: "Saved",
  saving: "Saving",
  unsaved: "Unsaved changes",
  error: "Could not save",
};

function parseContent(raw?: string) {
  if (!raw) return "";
  try {
    return JSON.parse(raw);
  } catch {
    return "";
  }
}

export function ArticleEditor({ article }: { article?: Article }) {
  const { user, profile } = useAuth();
  const [id] = useState(() => article?.id ?? newArticleId());
  const created = useRef(Boolean(article));

  const [title, setTitle] = useState(article?.title ?? "");
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");
  const [status, setStatus] = useState<ArticleStatus>(article?.status ?? "draft");
  const [words, setWords] = useState(article?.wordCount ?? 0);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [notice, setNotice] = useState("");

  const locked = status === "pending" || status === "published";
  const authorName =
    profile?.displayName ?? user?.displayName ?? user?.email ?? "Author";

  // Always holds the newest values, so delayed saves never use stale ones.
  const latest = useRef({ title, excerpt, status });
  useEffect(() => {
    latest.current = { title, excerpt, status };
  }, [title, excerpt, status]);

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const inFlight = useRef(false);
  const again = useRef(false);
  const queueRef = useRef<() => void>(() => {});

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editable: !locked,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true },
      }),
      ImageExtension,
      Youtube.configure({ nocookie: true }),
    ],
    content: parseContent(article?.content),
    editorProps: {
      attributes: {
        class: "prose-ink min-h-[320px] pb-24 outline-none",
        "aria-label": "Article body",
      },
    },
    onUpdate: ({ editor }) => {
      setWords(countWords(editor.getText()));
      queueRef.current();
    },
  });

  useEffect(() => {
    editor?.setEditable(!locked);
  }, [editor, locked]);

  const runSave = useCallback(async (): Promise<boolean> => {
    if (!editor || !user) return false;
    if (inFlight.current) {
      again.current = true; // another save runs right after this one
      return true;
    }
    inFlight.current = true;
    setSaveState("saving");
    try {
      do {
        again.current = false;
        const { title, excerpt, status } = latest.current;
        const draft: Draft = {
          title: title.trim(),
          excerpt: excerpt.trim(),
          content: JSON.stringify(editor.getJSON()),
          contentHtml: editor.getHTML(),
          wordCount: countWords(editor.getText()),
        };
        if (!created.current) {
          await createArticle(id, { uid: user.uid, name: authorName }, draft);
          created.current = true;
          window.history.replaceState(null, "", `/dashboard/articles/${id}/edit`);
        } else if (status === "rejected") {
          // Editing a rejected article turns it back into a draft.
          await updateArticle(id, draft, "draft");
          setStatus("draft");
        } else {
          await updateArticle(id, draft);
        }
      } while (again.current);
      setSaveState("saved");
      return true;
    } catch (err) {
      console.error("Save failed:", err);
      setSaveState("error");
      return false;
    } finally {
      inFlight.current = false;
    }
  }, [editor, user, id, authorName]);

  const queueSave = useCallback(() => {
    setSaveState("unsaved");
    clearTimeout(timer.current);
    timer.current = setTimeout(runSave, 1500);
  }, [runSave]);

  useEffect(() => {
    queueRef.current = queueSave;
  }, [queueSave]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (saveState === "saved") return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [saveState]);

  async function submit() {
    setNotice("");
    if (!title.trim() || words < 50) {
      setNotice("Add a title and at least 50 words before submitting for review.");
      return;
    }
    clearTimeout(timer.current);
    if (!(await runSave())) {
      setNotice("Could not save your article. Try again.");
      return;
    }
    try {
      await setArticleStatus(id, "pending");
      setStatus("pending");
    } catch (err) {
      console.error(err);
      setNotice("Could not submit your article. Try again.");
    }
  }

  async function withdraw() {
    setNotice("");
    try {
      await setArticleStatus(id, "draft");
      setStatus("draft");
    } catch (err) {
      console.error(err);
      setNotice("Could not withdraw your article. Try again.");
    }
  }

  const canSubmit = status === "draft" || status === "rejected";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/articles"
          className="text-sm text-ink-soft transition-colors hover:text-ink"
        >
          Back to articles
        </Link>

        <div className="flex items-center gap-4">
          <span
            aria-live="polite"
            className={`text-sm ${saveState === "error" ? "text-alert" : "text-ink-muted"}`}
          >
            {saveLabel[saveState]}
          </span>
          {saveState === "error" && (
            <button
              type="button"
              onClick={() => runSave()}
              className="text-sm font-medium text-rust underline-offset-4 hover:underline"
            >
              Try again
            </button>
          )}
          <StatusBadge status={status} />
          {canSubmit && (
            <button
              type="button"
              onClick={submit}
              disabled={saveState === "saving"}
              className="inline-flex h-9 items-center rounded-md bg-ink px-3.5 text-sm font-medium text-paper outline-none transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Submit for review
            </button>
          )}
        </div>
      </div>

      {notice && (
        <p
          role="alert"
          className="mt-4 rounded-md border border-alert/25 bg-alert/5 px-3.5 py-2.5 text-sm text-alert"
        >
          {notice}
        </p>
      )}

      {status === "pending" && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-rule-strong px-4 py-3 text-sm">
          <p className="text-ink-soft">
            Submitted for review. You can&rsquo;t edit it while it&rsquo;s being reviewed.
          </p>
          <button
            type="button"
            onClick={withdraw}
            className="font-medium text-rust underline-offset-4 hover:underline"
          >
            Withdraw and edit
          </button>
        </div>
      )}
      {status === "published" && (
        <p className="mt-4 rounded-md border border-rule-strong px-4 py-3 text-sm text-ink-soft">
          This article is published. Editing published articles isn&rsquo;t available yet.
        </p>
      )}
      {status === "rejected" && (
        <p className="mt-4 rounded-md border border-alert/25 bg-alert/5 px-4 py-3 text-sm text-alert">
          {article?.reviewNote
            ? `Changes requested: ${article.reviewNote}`
            : "The reviewer asked for changes. Edit your article and submit it again."}
        </p>
      )}

      <input
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          queueSave();
        }}
        disabled={locked}
        maxLength={120}
        placeholder="Title"
        aria-label="Title"
        className="mt-8 w-full bg-transparent font-display text-[34px] font-medium leading-[1.1] tracking-[-0.03em] outline-none placeholder:text-ink-muted/50 sm:text-[44px]"
      />

      <textarea
        value={excerpt}
        onChange={(e) => {
          setExcerpt(e.target.value);
          queueSave();
        }}
        disabled={locked}
        maxLength={200}
        rows={2}
        placeholder="A short summary for article lists and search results"
        aria-label="Summary"
        className="mt-3 w-full resize-none bg-transparent text-[17px] leading-relaxed text-ink-soft outline-none placeholder:text-ink-muted/50"
      />

      <div className="mt-6">
        {editor && <Toolbar editor={editor} disabled={locked} />}

        <div className="relative pt-6">
          {editor?.isEmpty && !locked && (
            <p
              aria-hidden
              className="pointer-events-none absolute left-0 top-6 text-[18px] leading-[1.75] text-ink-muted/50"
            >
              Start writing
            </p>
          )}
          <EditorContent editor={editor} />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-[5] border-t border-rule bg-paper/90 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-2.5 text-sm text-ink-muted sm:px-8">
          <span>{words} words</span>
          <span>{words === 0 ? 0 : readingTime(words)} min read</span>
        </div>
      </div>
    </div>
  );
}