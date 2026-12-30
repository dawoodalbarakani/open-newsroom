import type { MetadataRoute } from "next";

export const dynamic = "force-static";
import { articlePath, getPublishedArticleIndex, publicSiteUrl } from "@/lib/public-seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await getPublishedArticleIndex();
  return entries.map((entry) => ({
    url: new URL(articlePath(entry), publicSiteUrl).toString(),
    lastModified: entry.lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));
}
