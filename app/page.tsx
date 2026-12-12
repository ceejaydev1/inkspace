import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TypewriterHeading } from "@/components/typewriter-heading";
import { HeroActions } from "@/components/hero-actions";
import { ArticleList } from "@/components/article-list";
import { getPublishedArticles } from "@/lib/articles-server";

export const revalidate = 60;

const steps = [
  {
    title: "Write",
    text: "Draft in a focused editor. Your work saves as you go.",
  },
  {
    title: "Submit for review",
    text: "An editor checks each article before it reaches readers.",
  },
  {
    title: "Go live",
    text: "Approved articles are published and open to everyone.",
  },
];

export default async function Home() {
  const articles = await getPublishedArticles(6);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 sm:pb-28 sm:pt-24">
          <TypewriterHeading
            text="A place to write, publish, and be read"
            className="max-w-3xl font-display text-[44px] font-medium leading-[1.05] tracking-[-0.035em] sm:text-[68px]"
          />
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-soft">
            InkSpace is a publishing platform for writers and the people who
            read them. Share your work, discover new voices, and keep what
            matters to you.
          </p>
          <HeroActions />
        </section>

        <section id="latest" className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-[26px] font-medium tracking-[-0.02em]">
                Latest articles
              </h2>
              {articles.length > 0 && (
                <Link
                  href="/articles"
                  className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
                >
                  All articles
                </Link>
              )}
            </div>

            <div className="mt-8">
              {articles.length > 0 ? (
                <ArticleList items={articles} />
              ) : (
                <div className="border border-dashed border-rule-strong px-6 py-14 text-center">
                  <p className="font-medium">No articles yet</p>
                  <p className="mx-auto mt-1.5 max-w-sm text-[15px] text-ink-soft">
                    Published articles will appear here as soon as the first
                    authors go live.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="font-display text-[26px] font-medium tracking-[-0.02em]">
              How publishing works
            </h2>
            <ol className="mt-8 grid gap-10 sm:grid-cols-3 sm:gap-8">
              {steps.map((step, i) => (
                <li key={step.title} className="border-t border-ink pt-4">
                  <p className="text-sm tabular-nums text-ink-muted">{i + 1}</p>
                  <h3 className="mt-3 font-display text-lg font-medium tracking-[-0.01em]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}