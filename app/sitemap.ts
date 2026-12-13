import type { MetadataRoute } from "next";
import {
  getAuthors,
  getCategories,
  getPublishedArticles,
} from "@/lib/articles-server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories, authors] = await Promise.all([
    getPublishedArticles(500),
    getCategories(),
    getAuthors(),
  ]);
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/articles` },
    { url: `${SITE_URL}/authors` },
    ...categories.map((c) => ({ url: `${SITE_URL}/categories/${c.slug}` })),
    ...authors.map((a) => ({ url: `${SITE_URL}/authors/${a.id}` })),
    ...articles.map((a) => ({
      url: `${SITE_URL}/articles/${a.slug}`,
      lastModified: a.publishedAt ? new Date(a.publishedAt) : undefined,
    })),
  ];
}