import Link from "next/link";
import type { Category } from "@/lib/articles-server";

export function CategoryNav({
  categories,
  active,
}: {
  categories: Category[];
  active?: string;
}) {
  if (categories.length === 0) return null;

  const base =
    "inline-flex h-8 items-center rounded-md border px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-rust/40";
  const on = "border-ink bg-ink text-paper";
  const off = "border-rule-strong text-ink-soft hover:border-ink-muted hover:text-ink";

  return (
    <nav aria-label="Categories" className="flex flex-wrap gap-2">
      <Link
        href="/articles"
        aria-current={!active ? "page" : undefined}
        className={`${base} ${!active ? on : off}`}
      >
        All
      </Link>
      {categories.map((c) => (
        <Link
          key={c.slug}
          href={`/categories/${c.slug}`}
          aria-current={active === c.slug ? "page" : undefined}
          className={`${base} ${active === c.slug ? on : off}`}
        >
          {c.name}
        </Link>
      ))}
    </nav>
  );
}