"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";

function parse(raw: string) {
  try {
    return JSON.parse(raw);
  } catch {
    return "";
  }
}

export function ArticleViewer({ content }: { content: string }) {
  const editor = useEditor({
    immediatelyRender: false,
    editable: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: true,
          HTMLAttributes: {
            target: "_blank",
            rel: "noopener noreferrer nofollow",
          },
        },
      }),
      ImageExtension,
      Youtube.configure({ nocookie: true }),
    ],
    content: parse(content),
    editorProps: { attributes: { class: "prose-ink" } },
  });

  return <EditorContent editor={editor} />;
}