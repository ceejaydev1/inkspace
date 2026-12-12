import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ArticleList } from "@/components/article-list";
import { SearchForm } from "@/components/search-form";
import { CategoryNav } from "@/components/category-nav";
import { getCategories, getPublishedArticles } from "@/lib/articles-server";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Articles",
  description: "Read the latest articles published on InkSpace.",
  alternates: { canonical: "/articles" },
};

export default async function ArticlesPage() {
  const [articles, categories] = await Promise.all([
    getPublishedArticles(50),
    getCategories(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-14">
          <h1 className="font-display text-[34px] font-medium leading-tight tracking-[-0.03em] sm:text-[44px]">
            Articles
          </h1>
          <p className="mt-2 max-w-xl text-[17px] leading-relaxed text-ink-soft">
            The latest writing from InkSpace authors.
          </p>

          <div className="mt-8">
            <SearchForm />
          </div>
          <div className="mt-5">
            <CategoryNav categories={categories} />
          </div>

          <div className="mt-8">
            {articles.length > 0 ? (
              <ArticleList items={articles} />
            ) : (
              <div className="border border-dashed border-rule-strong px-6 py-14 text-center">
                <p className="font-medium">No articles yet</p>
                <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-soft">
                  Published articles will appear here.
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