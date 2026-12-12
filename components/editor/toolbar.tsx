"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/react";

type UrlMode = "link" | "image" | "video";

// Only http and https addresses are accepted.
function cleanUrl(value: string): string | null {
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const u = new URL(withScheme);
    return u.protocol === "http:" || u.protocol === "https:"
      ? u.toString()
      : null;
  } catch {
    return null;
  }
}

const btn =
  "grid h-8 min-w-8 place-items-center rounded px-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-rust/40 disabled:cursor-not-allowed disabled:opacity-40";
const on = "bg-ink text-paper";
const off = "text-ink-soft hover:bg-rule/60 hover:text-ink";

type Item = {
  key: string;
  label: React.ReactNode;
  title: string;
  active?: boolean;
  disabled?: boolean;
  run: () => void;
};

export function Toolbar({
  editor,
  disabled,
}: {
  editor: Editor;
  disabled: boolean;
}) {
  const [mode, setMode] = useState<UrlMode | null>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  function openMode(m: UrlMode) {
    setError("");
    setUrl(m === "link" ? (editor.getAttributes("link").href ?? "") : "");
    setMode(m);
  }

  function apply() {
    const value = url.trim();
    if (mode === "link" && value === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setMode(null);
      return;
    }
    const href = cleanUrl(value);
    if (!href) {
      setError("Enter a valid web address.");
      return;
    }
    if (mode === "link") {
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    } else if (mode === "image") {
      editor.chain().focus().setImage({ src: href }).run();
    } else if (mode === "video") {
      const ok = editor.chain().focus().setYoutubeVideo({ src: href }).run();
      if (!ok) {
        setError("That doesn't look like a YouTube link.");
        return;
      }
    }
    setMode(null);
  }

  const groups: Item[][] = [
    [
      {
        key: "h2",
        label: "H2",
        title: "Heading",
        active: editor.isActive("heading", { level: 2 }),
        run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      },
      {
        key: "h3",
        label: "H3",
        title: "Subheading",
        active: editor.isActive("heading", { level: 3 }),
        run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      },
    ],
    [
      {
        key: "bold",
        label: <span className="font-bold">B</span>,
        title: "Bold",
        active: editor.isActive("bold"),
        run: () => editor.chain().focus().toggleBold().run(),
      },
      {
        key: "italic",
        label: <span className="italic">I</span>,
        title: "Italic",
        active: editor.isActive("italic"),
        run: () => editor.chain().focus().toggleItalic().run(),
      },
      {
        key: "underline",
        label: <span className="underline">U</span>,
        title: "Underline",
        active: editor.isActive("underline"),
        run: () => editor.chain().focus().toggleUnderline().run(),
      },
    ],
    [
      {
        key: "ul",
        label: "List",
        title: "Bulleted list",
        active: editor.isActive("bulletList"),
        run: () => editor.chain().focus().toggleBulletList().run(),
      },
      {
        key: "ol",
        label: "1.",
        title: "Numbered list",
        active: editor.isActive("orderedList"),
        run: () => editor.chain().focus().toggleOrderedList().run(),
      },
      {
        key: "quote",
        label: "Quote",
        title: "Quote",
        active: editor.isActive("blockquote"),
        run: () => editor.chain().focus().toggleBlockquote().run(),
      },
      {
        key: "code",
        label: "Code",
        title: "Code block",
        active: editor.isActive("codeBlock"),
        run: () => editor.chain().focus().toggleCodeBlock().run(),
      },
    ],
    [
      {
        key: "link",
        label: "Link",
        title: "Link",
        active: editor.isActive("link"),
        run: () => openMode("link"),
      },
      {
        key: "image",
        label: "Image",
        title: "Insert image from a web address",
        run: () => openMode("image"),
      },
      {
        key: "video",
        label: "Video",
        title: "Embed a YouTube video",
        run: () => openMode("video"),
      },
    ],
    [
      {
        key: "undo",
        label: "Undo",
        title: "Undo",
        disabled: !editor.can().undo(),
        run: () => editor.chain().focus().undo().run(),
      },
      {
        key: "redo",
        label: "Redo",
        title: "Redo",
        disabled: !editor.can().redo(),
        run: () => editor.chain().focus().redo().run(),
      },
    ],
  ];

  const placeholder =
    mode === "link"
      ? "Paste a link"
      : mode === "image"
        ? "Paste an image address"
        : "Paste a YouTube link";

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="sticky top-14 z-[5] border-y border-rule bg-paper"
    >
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1 px-1 py-1.5">
        {groups.map((group, gi) => (
          <div key={gi} className="flex items-center gap-0.5">
            {gi > 0 && <span className="mx-1.5 h-5 w-px bg-rule" aria-hidden />}
            {group.map((item) => (
              <button
                key={item.key}
                type="button"
                title={item.title}
                aria-label={item.title}
                aria-pressed={item.active ?? undefined}
                disabled={disabled || item.disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={item.run}
                className={`${btn} ${item.active ? on : off}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        ))}
      </div>

      {mode && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            apply();
          }}
          className="border-t border-rule px-2 py-2"
        >
          <div className="flex items-center gap-2">
            <input
              autoFocus
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setMode(null)}
              placeholder={placeholder}
              aria-label={placeholder}
              className="h-9 min-w-0 flex-1 rounded-md border border-rule-strong bg-white px-3 text-sm outline-none focus:border-rust focus:ring-2 focus:ring-rust/25"
            />
            <button
              type="submit"
              className="h-9 rounded-md bg-ink px-3.5 text-sm font-medium text-paper outline-none hover:bg-black focus-visible:ring-2 focus-visible:ring-rust/40"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={() => setMode(null)}
              className="h-9 rounded-md px-3 text-sm font-medium text-ink-soft outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-rust/40"
            >
              Cancel
            </button>
          </div>
          {error && (
            <p role="alert" className="mt-1.5 text-[13px] text-alert">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}