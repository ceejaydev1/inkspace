import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getAuthors } from "@/lib/articles-server";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Authors",
  description: "Meet the writers publishing on InkSpace.",
  alternates: { canonical: "/authors" },
};

export default async function AuthorsPage() {
  const authors = await getAuthors();

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-14">
          <h1 className="font-display text-[34px] font-medium leading-tight tracking-[-0.03em] sm:text-[44px]">
            Authors
          </h1>
          <p className="mt-2 max-w-xl text-[17px] leading-relaxed text-ink-soft">
            The people writing on InkSpace.
          </p>

          <div className="mt-10">
            {authors.length > 0 ? (
              <ul className="divide-y divide-rule border-y border-rule">
                {authors.map((a) => (
                  <li key={a.id}>
                    <Link
                      href={`/authors/${a.id}`}
                      className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-6 outline-none"
                    >
                      <div className="min-w-0">
                        <h2 className="font-display text-[22px] font-medium tracking-[-0.02em] transition-colors group-hover:text-rust group-focus-visible:text-rust">
                          {a.name}
                        </h2>
                        {a.bio && (
                          <p className="mt-1 line-clamp-2 max-w-2xl text-[15px] leading-relaxed text-ink-soft">
                            {a.bio}
                          </p>
                        )}
                      </div>
                      <p className="text-sm text-ink-muted">
                        {a.articleCount}{" "}
                        {a.articleCount === 1 ? "article" : "articles"}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="border border-dashed border-rule-strong px-6 py-14 text-center">
                <p className="font-medium">No authors yet</p>
                <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-soft">
                  Authors appear here once they publish their first article.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}