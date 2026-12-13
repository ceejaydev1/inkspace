import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ArticleBody } from "@/components/article-body";
import { LikeButton } from "@/components/like-button";
import { BookmarkButton } from "@/components/bookmark-button";
import { Comments } from "@/components/comments";
import { getArticleBySlug } from "@/lib/articles-server";
import { SITE_URL, formatDate } from "@/lib/site";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) return { title: "Article not found" };

  const title = a.seoTitle || a.title;
  const description = a.seoDescription || a.excerpt || undefined;

  return {
    title,
    description,
    keywords: a.tags.length ? a.tags : undefined,
    alternates: { canonical: `/articles/${a.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      authors: [a.authorName],
      tags: a.tags.length ? a.tags : undefined,
      ...(a.publishedAt
        ? { publishedTime: new Date(a.publishedAt).toISOString() }
        : {}),
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.seoTitle || a.title,
    description: a.seoDescription || a.excerpt || undefined,
    articleSection: a.categoryName || undefined,
    keywords: a.tags.length ? a.tags.join(", ") : undefined,
    datePublished: a.publishedAt
      ? new Date(a.publishedAt).toISOString()
      : undefined,
    author: { "@type": "Person", name: a.authorName },
    mainEntityOfPage: `${SITE_URL}/articles/${a.slug}`,
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="flex-1">
        <article className="mx-auto max-w-3xl px-6 pb-24 pt-12">
          <div className="flex items-center gap-4 text-sm">
            <Link href="/articles" className="text-ink-soft transition-colors hover:text-ink">
              All articles
            </Link>
            {a.categorySlug && a.categoryName && (
              <Link
                href={`/categories/${a.categorySlug}`}
                className="font-medium text-rust underline-offset-4 hover:underline"
              >
                {a.categoryName}
              </Link>
            )}
          </div>

          <h1 className="mt-8 font-display text-[36px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[52px]">
            {a.title}
          </h1>
          {a.excerpt && (
            <p className="mt-4 text-[19px] leading-relaxed text-ink-soft">{a.excerpt}</p>
          )}
          <p className="mt-6 text-sm text-ink-muted">
            {a.authorId ? (
              <Link
                href={`/authors/${a.authorId}`}
                className="font-medium text-ink underline-offset-4 hover:underline"
              >
                {a.authorName}
              </Link>
            ) : (
              a.authorName
            )}
            , {formatDate(a.publishedAt)}, {a.readingTime} min read
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <LikeButton articleId={a.id} initialCount={a.likesCount} />
            <BookmarkButton
              articleId={a.id}
              slug={a.slug}
              title={a.title}
              authorName={a.authorName}
            />
          </div>

          <div className="mt-10 border-t border-rule pt-10">
            <ArticleBody content={a.content} />
          </div>

          {a.tags.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-2 border-t border-rule pt-6">
              {a.tags.map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/tags/${tag}`}
                    className="inline-flex h-8 items-center rounded-md border border-rule-strong px-3 text-sm text-ink-soft outline-none transition-colors hover:border-ink-muted hover:text-ink focus-visible:ring-2 focus-visible:ring-rust/40"
                  >
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Comments articleId={a.id} />
        </article>
      </main>

      <SiteFooter />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}