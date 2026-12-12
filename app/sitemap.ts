import type { MetadataRoute } from "next";
import { getCategories, getPublishedArticles } from "@/lib/articles-server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories] = await Promise.all([
    getPublishedArticles(500),
    getCategories(),
  ]);
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/articles` },
    ...categories.map((c) => ({ url: `${SITE_URL}/categories/${c.slug}` })),
    ...articles.map((a) => ({
      url: `${SITE_URL}/articles/${a.slug}`,
      lastModified: a.publishedAt ? new Date(a.publishedAt) : undefined,
    })),
  ];
}