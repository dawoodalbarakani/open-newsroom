import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException,
  Param, Post, Put, UseGuards,
} from "@nestjs/common";
import { and, asc, eq, inArray } from "drizzle-orm";
import { AuthModule } from "../auth/auth.module";
import { JwtAuthGuard } from "../auth/auth.guard";
import { DatabaseService } from "../db/database.module";
import { articleCategories, articles, categories } from "../db/schema";
import { CurrentOrganization, OrganizationAccessGuard, RequireOrganizationAction } from "../tenancy/organization-access";
import { normalizeCategoryInput, normalizeCategoryIds } from "./taxonomy-validation";

type OrganizationContext = { id: string };
@Controller("organizations/:organizationId")
@UseGuards(JwtAuthGuard, OrganizationAccessGuard)
export class TaxonomyController {
  constructor(private readonly database: DatabaseService) {}

  @Get("categories")
  @RequireOrganizationAction("taxonomy.manage")
  async list(@CurrentOrganization() organization: OrganizationContext) {
    const items = await this.database.withOrganizationScope(organization.id, (tx) =>
      tx.select().from(categories).where(eq(categories.organizationId, organization.id)).orderBy(asc(categories.name)));
    return { categories: items };
  }

  @Post("categories")
  @RequireOrganizationAction("taxonomy.manage")
  async create(@CurrentOrganization() organization: OrganizationContext, @Body() body: { name?: string; slug?: string; description?: string }) {
    let input: ReturnType<typeof normalizeCategoryInput>;
    try { input = normalizeCategoryInput(body); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Invalid category"); }
    try {
      const [category] = await this.database.withOrganizationScope(organization.id, (tx) =>
        tx.insert(categories).values({ organizationId: organization.id, ...input }).returning());
      return { category };
    } catch (error) {
      if (error instanceof Error && error.message.includes("categories_org_slug_unique")) {
        throw new ConflictException("A category with this slug already exists");
      }
      throw error;
    }
  }

  @Put("categories/:categoryId")
  @RequireOrganizationAction("taxonomy.manage")
  async update(
    @CurrentOrganization() organization: OrganizationContext,
    @Param("categoryId") categoryId: string,
    @Body() body: { name?: string; slug?: string; description?: string },
  ) {
    let input: ReturnType<typeof normalizeCategoryInput>;
    try { input = normalizeCategoryInput(body); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Invalid category"); }
    try {
      const [category] = await this.database.withOrganizationScope(organization.id, (tx) => tx.update(categories)
        .set(input).where(and(eq(categories.id, categoryId), eq(categories.organizationId, organization.id))).returning());
      if (!category) throw new NotFoundException("Category not found");
      return { category };
    } catch (error) {
      if (error instanceof Error && error.message.includes("categories_org_slug_unique")) {
        throw new ConflictException("A category with this slug already exists");
      }
      throw error;
    }
  }

  @Delete("categories/:categoryId")
  @RequireOrganizationAction("taxonomy.manage")
  async remove(@CurrentOrganization() organization: OrganizationContext, @Param("categoryId") categoryId: string) {
    const [deleted] = await this.database.withOrganizationScope(organization.id, (tx) => tx.delete(categories)
      .where(and(eq(categories.id, categoryId), eq(categories.organizationId, organization.id))).returning({ id: categories.id }));
    if (!deleted) throw new NotFoundException("Category not found");
    return { success: true };
  }

  @Get("articles/:articleId/categories")
  @RequireOrganizationAction("articles.read")
  async listArticleCategories(@CurrentOrganization() organization: OrganizationContext, @Param("articleId") articleId: string) {
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const [article] = await tx.select({ id: articles.id }).from(articles).where(and(
        eq(articles.id, articleId), eq(articles.organizationId, organization.id),
      )).limit(1);
      if (!article) throw new NotFoundException("Article not found");
      const assigned = await tx.select({ id: categories.id, name: categories.name, slug: categories.slug })
        .from(articleCategories).innerJoin(categories, eq(categories.id, articleCategories.categoryId))
        .where(and(eq(articleCategories.articleId, articleId), eq(articleCategories.organizationId, organization.id)));
      return { categories: assigned };
    });
  }

  @Put("articles/:articleId/categories")
  @RequireOrganizationAction("taxonomy.manage")
  async replaceArticleCategories(
    @CurrentOrganization() organization: OrganizationContext,
    @Param("articleId") articleId: string,
    @Body() body: { categoryIds?: unknown },
  ) {
    let categoryIds: string[];
    try { categoryIds = normalizeCategoryIds(body.categoryIds); }
    catch (error) { throw new BadRequestException(error instanceof Error ? error.message : "Invalid category IDs"); }
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const [article] = await tx.select({ id: articles.id }).from(articles).where(and(
        eq(articles.id, articleId), eq(articles.organizationId, organization.id),
      )).limit(1);
      if (!article) throw new NotFoundException("Article not found");
      if (categoryIds.length) {
        const valid = await tx.select({ id: categories.id }).from(categories).where(and(
          eq(categories.organizationId, organization.id), inArray(categories.id, categoryIds),
        ));
        if (valid.length !== categoryIds.length) throw new BadRequestException("One or more categories do not belong to this newsroom");
      }
      await tx.delete(articleCategories).where(and(
        eq(articleCategories.articleId, articleId), eq(articleCategories.organizationId, organization.id),
      ));
      if (categoryIds.length) {
        await tx.insert(articleCategories).values(categoryIds.map((categoryId) => ({
          organizationId: organization.id, articleId, categoryId,
        })));
      }
      return { categoryIds };
    });
  }
}
