import { describe, expect, it } from "vitest";
import { articlePath, publicBasePath, publicSiteUrl } from "./public-seo";

describe("public SEO URL helpers", () => {
  it("creates a locale-specific, encoded article route under the deployment base path", () => {
    expect(articlePath({
      organizationSlug: "official-newsroom",
      articleSlug: "annual-report-2026",
      locale: "ar",
      lastModified: "2026-12-30T10:00:00.000Z",
    })).toBe(`${publicBasePath}/newsroom/official-newsroom/annual-report-2026/ar/`);
  });

  it("uses a valid absolute site origin for canonical and sitemap URL construction", () => {
    expect(() => new URL(publicSiteUrl)).not.toThrow();
  });
});
