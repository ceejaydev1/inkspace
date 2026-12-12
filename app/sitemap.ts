import type { MetadataRoute } from "next";
import { getPublishedArticles } from "@/lib/articles-server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getPublishedArticles(500);
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/articles` },
    ...articles.map((a) => ({
      url: `${SITE_URL}/articles/${a.slug}`,
      lastModified: a.publishedAt ? new Date(a.publishedAt) : undefined,
    })),
  ];
}