import type { MetadataRoute } from "next";
import { articlePath, getPublishedArticleIndex, publicBasePath, publicSiteUrl } from "@/lib/public-seo";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await getPublishedArticleIndex();
  return [
    {
      url: new URL(`${publicBasePath}/`, publicSiteUrl).toString(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: new URL(`${publicBasePath}/newsroom/`, publicSiteUrl).toString(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...entries.map((entry) => ({
      url: new URL(articlePath(entry), publicSiteUrl).toString(),
      lastModified: entry.lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
