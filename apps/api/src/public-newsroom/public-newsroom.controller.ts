import { BadRequestException, Controller, Get, NotFoundException, Param, Query } from "@nestjs/common";
import { and, asc, desc, eq, ilike, inArray, or } from "drizzle-orm";
import { DatabaseService } from "../db/database.module";
import { articleCategories, articles, categories, organizations } from "../db/schema";
import { toPublicArticle } from "./public-newsroom";
import { normalizePublicSearch } from "./public-taxonomy";

@Controller("public/newsrooms/:organizationSlug")
export class PublicNewsroomController {
  constructor(private readonly database: DatabaseService) {}

  @Get("categories")
  async listCategories(@Param("organizationSlug") organizationSlug: string) {
    const organization = await this.findOrganization(organizationSlug);
    const items = await this.database.withOrganizationScope(organization.id, async (tx) =>
      tx.selectDistinct({
        id: categories.id, name: categories.name, slug: categories.slug, description: categories.description,
      }).from(categories)
        .innerJoin(articleCategories, and(
          eq(articleCategories.categoryId, categories.id),
          eq(articleCategories.organizationId, organization.id),
        ))
        .innerJoin(articles, and(
          eq(articles.id, articleCategories.articleId),
          eq(articles.organizationId, organization.id),
          eq(articles.status, "published"),
        ))
        .where(eq(categories.organizationId, organization.id))
        .orderBy(asc(categories.name),
      ),
    );
    return { newsroom: { name: organization.name, slug: organization.slug }, categories: items };
  }

  @Get("articles")
  async list(
    @Param("organizationSlug") organizationSlug: string,
    @Query("locale") locale?: string,
    @Query("q") query?: string,
    @Query("category") category?: string,
  ) {
    let filters: ReturnType<typeof normalizePublicSearch>;
    try {
      filters = normalizePublicSearch({ query, category, locale });
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "Invalid search filters");
    }
    const organization = await this.findOrganization(organizationSlug);
    const items = await this.database.withOrganizationScope(organization.id, async (tx) => {
      const conditions = [eq(articles.organizationId, organization.id), eq(articles.status, "published")];
      if (filters.locale) conditions.push(eq(articles.locale, filters.locale));
      if (filters.query) {
        const escaped = filters.query.replace(/[\\%_]/g, "\\$&");
        const pattern = `%${escaped}%`;
        conditions.push(or(ilike(articles.title, pattern), ilike(articles.summary, pattern), ilike(articles.body, pattern))!);
      }
      if (filters.category) {
        const [matchedCategory] = await tx.select({ id: categories.id }).from(categories).where(and(
          eq(categories.organizationId, organization.id), eq(categories.slug, filters.category),
        )).limit(1);
        if (!matchedCategory) return [];
        const linkedArticles = await tx.select({ articleId: articleCategories.articleId }).from(articleCategories)
          .where(and(eq(articleCategories.organizationId, organization.id), eq(articleCategories.categoryId, matchedCategory.id)));
        if (!linkedArticles.length) return [];
        conditions.push(inArray(articles.id, linkedArticles.map((item: { articleId: string }) => item.articleId)));
      }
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
