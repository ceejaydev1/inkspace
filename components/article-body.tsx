import { Fragment, type ReactNode } from "react";

type Mark = { type: string; attrs?: Record<string, unknown> };
type DocNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: DocNode[];
  marks?: Mark[];
  text?: string;
};

function safeUrl(value: unknown, allowMail = false): string | null {
  if (typeof value !== "string") return null;
  try {
    const u = new URL(value);
    if (u.protocol === "http:" || u.protocol === "https:") return u.toString();
    if (allowMail && u.protocol === "mailto:") return u.toString();
  } catch {
    // not a valid address
  }
  return null;
}

function youtubeId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const u = new URL(value);
    const host = u.hostname.replace(/^(www|m)\./, "");
    let id: string | null = null;
    if (host === "youtu.be") {
      id = u.pathname.slice(1);
    } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") {
        id = u.searchParams.get("v");
      } else {
        id = u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ?? null;
      }
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function renderText(node: DocNode, key: number): ReactNode {
  let out: ReactNode = node.text ?? "";
  for (const mark of node.marks ?? []) {
    switch (mark.type) {
      case "bold":
        out = <strong>{out}</strong>;
        break;
      case "italic":
        out = <em>{out}</em>;
        break;
      case "underline":
        out = <u>{out}</u>;
        break;
      case "strike":
        out = <s>{out}</s>;
        break;
      case "code":
        out = <code>{out}</code>;
        break;
      case "link": {
        const href = safeUrl(mark.attrs?.href, true);
        if (href) {
          out = (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow">
              {out}
            </a>
          );
        }
        break;
      }
    }
  }
  return <Fragment key={key}>{out}</Fragment>;
}

function renderChildren(node: DocNode): ReactNode {
  return node.content?.map((child, i) => renderNode(child, i));
}

function renderNode(node: DocNode, key: number): ReactNode {
  switch (node.type) {
    case "text":
      return renderText(node, key);
    case "paragraph":
      return node.content?.length ? (
        <p key={key}>{renderChildren(node)}</p>
      ) : null;
    case "heading": {
      const Tag = node.attrs?.level === 3 ? "h3" : "h2";
      return <Tag key={key}>{renderChildren(node)}</Tag>;
    }
    case "bulletList":
      return <ul key={key}>{renderChildren(node)}</ul>;
    case "orderedList":
      return <ol key={key}>{renderChildren(node)}</ol>;
    case "listItem":
      return <li key={key}>{renderChildren(node)}</li>;
    case "blockquote":
      return <blockquote key={key}>{renderChildren(node)}</blockquote>;
    case "codeBlock":
      return (
        <pre key={key}>
          <code>{node.content?.map((c) => c.text ?? "").join("")}</code>
        </pre>
      );
    case "hardBreak":
      return <br key={key} />;
    case "horizontalRule":
      return <hr key={key} />;
    case "image": {
      const src = safeUrl(node.attrs?.src);
      if (!src) return null;
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={key} src={src} alt={alt} loading="lazy" />
      );
    }
    case "youtube": {
      const id = youtubeId(node.attrs?.src);
      if (!id) return null;
      return (
        <div key={key} data-youtube-video>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            title="YouTube video"
            loading="lazy"
            allowFullScreen
          />
        </div>
      );
    }
    default:
      // Unknown blocks are skipped, so only known content is ever rendered.
      return null;
  }
}

export function ArticleBody({ content }: { content: string }) {
  let doc: DocNode | null = null;
  try {
    doc = JSON.parse(content);
  } catch {
    doc = null;
  }
  if (!doc) return null;
  return <div className="prose-ink">{renderChildren(doc)}</div>;
}