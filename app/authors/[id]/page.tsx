import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ArticleList } from "@/components/article-list";
import { getArticlesByAuthor, getAuthor } from "@/lib/articles-server";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const author = await getAuthor(id);
  if (!author) return { title: "Author not found" };
  return {
    title: author.name,
    description: author.bio || `Articles by ${author.name} on InkSpace.`,
    alternates: { canonical: `/authors/${author.id}` },
  };
}

export default async function AuthorPage({ params }: Props) {
  const { id } = await params;
  const author = await getAuthor(id);
  if (!author) notFound();

  const articles = await getArticlesByAuthor(id);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-14">
          <Link
            href="/authors"
            className="text-sm text-ink-soft transition-colors hover:text-ink"
          >
            All authors
          </Link>

          <h1 className="mt-6 font-display text-[34px] font-medium leading-tight tracking-[-0.03em] sm:text-[44px]">
            {author.name}
          </h1>
          {author.bio && (
            <p className="mt-3 max-w-2xl whitespace-pre-wrap text-[17px] leading-relaxed text-ink-soft">
              {author.bio}
            </p>
          )}
          <p className="mt-4 text-sm text-ink-muted">
            {articles.length} published{" "}
            {articles.length === 1 ? "article" : "articles"}
          </p>

          <div className="mt-10">
            {articles.length > 0 ? (
              <ArticleList items={articles} />
            ) : (
              <div className="border border-dashed border-rule-strong px-6 py-14 text-center">
                <p className="font-medium">No published articles yet</p>
                <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-soft">
                  Check back soon.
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