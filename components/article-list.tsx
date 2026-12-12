import Link from "next/link";
import type { ArticleSummary } from "@/lib/articles-server";
import { formatDate } from "@/lib/site";

export function ArticleList({ items }: { items: ArticleSummary[] }) {
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {items.map((a) => (
        <li key={a.id}>
          <Link
            href={`/articles/${a.slug}`}
            className="group block py-7 outline-none"
          >
            <h3 className="font-display text-[22px] font-medium leading-snug tracking-[-0.02em] transition-colors group-hover:text-rust group-focus-visible:text-rust sm:text-[26px]">
              {a.title || "Untitled"}
            </h3>
            {a.excerpt && (
              <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-ink-soft">
                {a.excerpt}
              </p>
            )}
            <p className="mt-3 text-sm text-ink-muted">
              {[
                a.categoryName,
                a.authorName,
                formatDate(a.publishedAt),
                `${a.readingTime} min read`,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}