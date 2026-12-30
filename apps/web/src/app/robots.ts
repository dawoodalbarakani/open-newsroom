import type { MetadataRoute } from "next";
import { publicBasePath, publicSiteUrl } from "@/lib/public-seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: [`${publicBasePath}/studio/`] }],
    sitemap: `${publicSiteUrl}${publicBasePath}/sitemap.xml`,
  };
}
