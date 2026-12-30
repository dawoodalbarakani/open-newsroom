import { Controller, Get } from "@nestjs/common";
import { and, asc, desc, eq } from "drizzle-orm";
import { DatabaseService } from "../db/database.module";
import { articles, organizations } from "../db/schema";

@Controller("public")
export class PublicSitemapController {
  constructor(private readonly database: DatabaseService) {}

  @Get("sitemap")
  async sitemap() {
    const newsrooms = await this.database.db.select({
      id: organizations.id, slug: organizations.slug,
    }).from(organizations).orderBy(asc(organizations.slug));

    const entries = [];
    for (const newsroom of newsrooms) {
      const published = await this.database.withOrganizationScope(newsroom.id, async (tx) =>
        tx.select({
          slug: articles.slug,
          locale: articles.locale,
          updatedAt: articles.updatedAt,
        }).from(articles)
          .where(and(eq(articles.organizationId, newsroom.id), eq(articles.status, "published"))!)
          .orderBy(desc(articles.updatedAt)),
      );
      for (const article of published) {
        entries.push({
          organizationSlug: newsroom.slug,
          articleSlug: article.slug,
          locale: article.locale,
          lastModified: article.updatedAt.toISOString(),
        });
      }
    }
    return { entries };
  }
}
