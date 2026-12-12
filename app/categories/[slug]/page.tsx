import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ArticleList } from "@/components/article-list";
import { SearchForm } from "@/components/search-form";
import { CategoryNav } from "@/components/category-nav";
import {
  getArticlesByCategory,
  getCategories,
  getCategory,
} from "@/lib/articles-server";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: category.name,
    description:
      category.description || `Articles in ${category.name} on InkSpace.`,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const [category, categories] = await Promise.all([
    getCategory(slug),
    getCategories(),
  ]);
  if (!category) notFound();

  const articles = await getArticlesByCategory(slug);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-14">
          <h1 className="font-display text-[34px] font-medium leading-tight tracking-[-0.03em] sm:text-[44px]">
            {category.name}
          </h1>
          {category.description && (
            <p className="mt-2 max-w-xl text-[17px] leading-relaxed text-ink-soft">
              {category.description}
            </p>
          )}

          <div className="mt-8">
            <SearchForm />
          </div>
          <div className="mt-5">
            <CategoryNav categories={categories} active={slug} />
          </div>

          <div className="mt-8">
            {articles.length > 0 ? (
              <ArticleList items={articles} />
            ) : (
              <div className="border border-dashed border-rule-strong px-6 py-14 text-center">
                <p className="font-medium">No articles in this category yet</p>
                <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-soft">
                  Check back soon, or browse all articles.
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