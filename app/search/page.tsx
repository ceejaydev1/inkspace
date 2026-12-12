import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ArticleList } from "@/components/article-list";
import { SearchForm } from "@/components/search-form";
import { searchArticles } from "@/lib/articles-server";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false },
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const raw = Array.isArray(params.q) ? params.q[0] : params.q;
  const q = (raw ?? "").trim().slice(0, 80);

  const results = q ? await searchArticles(q) : [];

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-14">
          <h1 className="font-display text-[34px] font-medium leading-tight tracking-[-0.03em] sm:text-[44px]">
            Search
          </h1>

          <div className="mt-6">
            <SearchForm defaultValue={q} />
          </div>

          <div className="mt-8">
            {!q ? (
              <p className="text-[15px] text-ink-soft">
                Search by title, summary, author, category, or tag.
              </p>
            ) : results.length > 0 ? (
              <>
                <p className="mb-4 text-sm text-ink-muted">
                  {results.length} {results.length === 1 ? "result" : "results"}{" "}
                  for &ldquo;{q}&rdquo;
                </p>
                <ArticleList items={results} />
              </>
            ) : (
              <div className="border border-dashed border-rule-strong px-6 py-14 text-center">
                <p className="font-medium">No results for &ldquo;{q}&rdquo;</p>
                <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-soft">
                  Try a different word, or check the spelling.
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