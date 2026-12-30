import { BadRequestException, Controller, Get, NotFoundException, Param, Query } from "@nestjs/common";
import { and, desc, eq } from "drizzle-orm";
import { DatabaseService } from "../db/database.module";
import { articles, organizations } from "../db/schema";
import { toPublicArticle, type PublicArticleRecord } from "./public-newsroom";

@Controller("public/newsrooms/:organizationSlug")
export class PublicNewsroomController {
  constructor(private readonly database: DatabaseService) {}

  @Get("articles")
  async list(@Param("organizationSlug") organizationSlug: string, @Query("locale") locale?: string) {
    if (locale && locale !== "en" && locale !== "ar") throw new BadRequestException("Locale must be en or ar");
    const organization = await this.findOrganization(organizationSlug);
    const items = await this.database.withOrganizationScope(organization.id, async (tx) => {
      const conditions = [eq(articles.organizationId, organization.id), eq(articles.status, "published")];
      if (locale) conditions.push(eq(articles.locale, locale));
      return tx.select({
        id: articles.id, title: articles.title, slug: articles.slug, summary: articles.summary,
        locale: articles.locale, publishedAt: articles.publishedAt, updatedAt: articles.updatedAt,
      }).from(articles).where(and(...conditions)).orderBy(desc(articles.publishedAt)).limit(50);
    });
    return { newsroom: { name: organization.name, slug: organization.slug }, articles: items.map(toPublicArticle) };
  }

  @Get("articles/:articleSlug")
  async getArticle(
    @Param("organizationSlug") organizationSlug: string,
    @Param("articleSlug") articleSlug: string,
    @Query("locale") locale?: string,
  ) {
    if (locale && locale !== "en" && locale !== "ar") throw new BadRequestException("Locale must be en or ar");
    const organization = await this.findOrganization(organizationSlug);
    const [article] = await this.database.withOrganizationScope(organization.id, async (tx) =>
      tx.select({
        id: articles.id, title: articles.title, slug: articles.slug, summary: articles.summary,
        body: articles.body, locale: articles.locale, publishedAt: articles.publishedAt, updatedAt: articles.updatedAt,
      }).from(articles).where(and(
        eq(articles.organizationId, organization.id), eq(articles.status, "published"),
        eq(articles.slug, articleSlug), ...(locale ? [eq(articles.locale, locale)] : []),
      )).limit(1),
    );
    if (!article) throw new NotFoundException("Published article not found");
    return { newsroom: { name: organization.name, slug: organization.slug }, article: toPublicArticle(article) };
  }

  private async findOrganization(slug: string) {
    const [organization] = await this.database.db.select({
      id: organizations.id, name: organizations.name, slug: organizations.slug,
    }).from(organizations).where(eq(organizations.slug, slug)).limit(1);
    if (!organization) throw new NotFoundException("Newsroom not found");
    return organization;
  }
}
