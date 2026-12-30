import type { MetadataRoute } from "next";

export const dynamic = "force-static";
import { publicBasePath, publicSiteUrl } from "@/lib/public-seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: [`${publicBasePath}/studio/`] }],
    sitemap: `${publicSiteUrl}${publicBasePath}/sitemap.xml`,
  };
}
