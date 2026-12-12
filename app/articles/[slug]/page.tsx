import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ArticleBody } from "@/components/article-body";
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
    alternates: { canonical: `/articles/${a.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      authors: [a.authorName],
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
          <Link
            href="/articles"
            className="text-sm text-ink-soft transition-colors hover:text-ink"
          >
            All articles
          </Link>

          <h1 className="mt-8 font-display text-[36px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[52px]">
            {a.title}
          </h1>
          {a.excerpt && (
            <p className="mt-4 text-[19px] leading-relaxed text-ink-soft">
              {a.excerpt}
            </p>
          )}
          <p className="mt-6 text-sm text-ink-muted">
            {a.authorName}, {formatDate(a.publishedAt)}, {a.readingTime} min
            read
          </p>

          <div className="mt-10 border-t border-rule pt-10">
            <ArticleBody content={a.content} />
          </div>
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