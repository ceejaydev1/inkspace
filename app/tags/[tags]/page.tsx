import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ArticleList } from "@/components/article-list";
import { getArticlesByTag } from "@/lib/articles-server";

export const revalidate = 60;

type Props = { params: Promise<{ tag: string }> };

const TAG = /^[a-z0-9-]{1,30}$/;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  if (!TAG.test(tag)) return { title: "Tag not found" };
  return {
    title: `Tagged ${tag}`,
    description: `Articles tagged ${tag} on InkSpace.`,
    alternates: { canonical: `/tags/${tag}` },
  };
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  if (!TAG.test(tag)) notFound();

  const articles = await getArticlesByTag(tag);
  if (articles.length === 0) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-14">
          <Link
            href="/articles"
            className="text-sm text-ink-soft transition-colors hover:text-ink"
          >
            All articles
          </Link>
          <h1 className="mt-6 font-display text-[34px] font-medium leading-tight tracking-[-0.03em] sm:text-[44px]">
            Tagged &ldquo;{tag}&rdquo;
          </h1>
          <p className="mt-2 text-[17px] text-ink-soft">
            {articles.length} {articles.length === 1 ? "article" : "articles"}
          </p>

          <div className="mt-8">
            <ArticleList items={articles} />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}