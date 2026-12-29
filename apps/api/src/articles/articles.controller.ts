import {
  BadRequestException, Body, ConflictException, Controller, Get, NotFoundException,
  Param, Patch, Post, Query, Req, UseGuards,
} from "@nestjs/common";
import { and, desc, eq } from "drizzle-orm";
import { nextArticleStatus, validateArticleInput, type ArticleStatus, type ArticleWorkflowAction } from "@open-newsroom/content";
import { AuthenticatedRequest, JwtAuthGuard } from "../auth/auth.guard";
import { DatabaseService } from "../db/database.module";
import { articleRevisions, articles } from "../db/schema";
import { CurrentOrganization, OrganizationAccessGuard, RequireOrganizationAction } from "../tenancy/organization-access";

type OrganizationContext = { id: string; role: string };
type ArticleDraft = { title?: string; slug?: string; locale?: string; summary?: string; body?: string };

async function appendRevision(tx: any, article: any, userId: string) {
  const [latest] = await tx.select({ version: articleRevisions.version })
    .from(articleRevisions).where(eq(articleRevisions.articleId, article.id))
    .orderBy(desc(articleRevisions.version)).limit(1);
  const [revision] = await tx.insert(articleRevisions).values({
    organizationId: article.organizationId, articleId: article.id, version: (latest?.version ?? 0) + 1,
    title: article.title, slug: article.slug, summary: article.summary, body: article.body,
    status: article.status, createdBy: userId,
  }).returning();
  return revision;
}

@Controller("organizations/:organizationId/articles")
@UseGuards(JwtAuthGuard, OrganizationAccessGuard)
export class ArticlesController {
  constructor(private readonly database: DatabaseService) {}

  @Get()
  @RequireOrganizationAction("articles.read")
  async list(
    @CurrentOrganization() organization: OrganizationContext,
    @Query("status") status?: string,
    @Query("locale") locale?: string,
    @Query("limit") limitValue?: string,
  ) {
    if (status && !["draft", "in_review", "approved", "scheduled", "published", "archived"].includes(status)) {
      throw new BadRequestException("Unsupported article status");
    }
    if (locale && locale !== "en" && locale !== "ar") throw new BadRequestException("Locale must be en or ar");
    const limit = Math.min(Math.max(Number.parseInt(limitValue ?? "30", 10) || 30, 1), 100);
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const conditions = [eq(articles.organizationId, organization.id)];
      if (status) conditions.push(eq(articles.status, status));
      if (locale) conditions.push(eq(articles.locale, locale));
      const items = await tx.select().from(articles).where(and(...conditions)).orderBy(desc(articles.updatedAt)).limit(limit);
      return { articles: items };
    });
  }

  @Post()
  @RequireOrganizationAction("articles.create")
  async create(
    @CurrentOrganization() organization: OrganizationContext,
    @Req() request: AuthenticatedRequest,
    @Body() body: ArticleDraft,
  ) {
    const input = { title: body.title?.trim(), slug: body.slug?.trim(), locale: body.locale, summary: body.summary ?? "", body: body.body ?? "" };
    const errors = validateArticleInput(input);
    if (errors.length) throw new BadRequestException({ message: "Article validation failed", errors });
    try {
      return await this.database.withOrganizationScope(organization.id, async (tx) => {
        const [article] = await tx.insert(articles).values({
          organizationId: organization.id, authorId: request.user!.id,
          title: input.title!, slug: input.slug!, locale: input.locale!, summary: input.summary, body: input.body, status: "draft",
        }).returning();
        await appendRevision(tx, article, request.user!.id);
        return { article };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("articles_org_slug_locale_unique")) throw new ConflictException("An article with this slug already exists for the selected locale");
      throw error;
    }
  }

  @Get(":articleId")
  @RequireOrganizationAction("articles.read")
  async getOne(@CurrentOrganization() organization: OrganizationContext, @Param("articleId") articleId: string) {
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const [article] = await tx.select().from(articles).where(and(
        eq(articles.id, articleId), eq(articles.organizationId, organization.id),
      )).limit(1);
      if (!article) throw new NotFoundException("Article not found");
      return { article };
    });
  }

  @Get(":articleId/revisions")
  @RequireOrganizationAction("articles.read")
  async revisions(@CurrentOrganization() organization: OrganizationContext, @Param("articleId") articleId: string) {
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const [article] = await tx.select({ id: articles.id }).from(articles).where(and(
        eq(articles.id, articleId), eq(articles.organizationId, organization.id),
      )).limit(1);
      if (!article) throw new NotFoundException("Article not found");
      const revisions = await tx.select().from(articleRevisions)
        .where(and(eq(articleRevisions.articleId, articleId), eq(articleRevisions.organizationId, organization.id)))
        .orderBy(desc(articleRevisions.version));
      return { revisions };
    });
  }

  @Patch(":articleId")
  @RequireOrganizationAction("articles.update_own")
  async update(
    @CurrentOrganization() organization: OrganizationContext,
    @Req() request: AuthenticatedRequest,
    @Param("articleId") articleId: string,
    @Body() body: ArticleDraft,
  ) {
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const [existing] = await tx.select().from(articles).where(and(
        eq(articles.id, articleId), eq(articles.organizationId, organization.id),
      )).limit(1);
      if (!existing) throw new NotFoundException("Article not found");
      const canEditAny = ["owner", "admin", "editor"].includes(organization.role);
      if (!canEditAny && existing.authorId !== request.user!.id) throw new NotFoundException("Article not found");
      if (existing.status !== "draft") throw new BadRequestException("Only draft articles can be edited");
      const input = {
        title: body.title === undefined ? existing.title : body.title.trim(),
        slug: body.slug === undefined ? existing.slug : body.slug.trim(),
        locale: body.locale ?? existing.locale,
        summary: body.summary ?? existing.summary,
        body: body.body ?? existing.body,
      };
      const errors = validateArticleInput(input);
      if (errors.length) throw new BadRequestException({ message: "Article validation failed", errors });
      const [article] = await tx.update(articles).set({
        title: input.title, slug: input.slug, locale: input.locale,
        summary: input.summary, body: input.body, updatedAt: new Date(),
      }).where(eq(articles.id, articleId)).returning();
      await appendRevision(tx, article, request.user!.id);
      return { article };
    });
  }

  @Post(":articleId/submit-review")
  @RequireOrganizationAction("articles.update_own")
  async submitForReview(
    @CurrentOrganization() organization: OrganizationContext,
    @Req() request: AuthenticatedRequest,
    @Param("articleId") articleId: string,
  ) {
    return this.transition(organization, request.user!.id, articleId, "submit_for_review");
  }

  @Post(":articleId/review")
  @RequireOrganizationAction("articles.review")
  async review(
    @CurrentOrganization() organization: OrganizationContext,
    @Req() request: AuthenticatedRequest,
    @Param("articleId") articleId: string,
    @Body() body: { decision?: "approve" | "request_changes" },
  ) {
    if (body.decision !== "approve" && body.decision !== "request_changes") {
      throw new BadRequestException("Decision must be approve or request_changes");
    }
    return this.transition(organization, request.user!.id, articleId, body.decision);
  }

  @Post(":articleId/publish")
  @RequireOrganizationAction("articles.publish")
  async publish(
    @CurrentOrganization() organization: OrganizationContext,
    @Req() request: AuthenticatedRequest,
    @Param("articleId") articleId: string,
  ) {
    return this.transition(organization, request.user!.id, articleId, "publish");
  }

  @Post(":articleId/archive")
  @RequireOrganizationAction("articles.delete")
  async archive(
    @CurrentOrganization() organization: OrganizationContext,
    @Req() request: AuthenticatedRequest,
    @Param("articleId") articleId: string,
  ) {
    return this.transition(organization, request.user!.id, articleId, "archive");
  }

  private async transition(
    organization: OrganizationContext,
    userId: string,
    articleId: string,
    action: ArticleWorkflowAction,
  ) {
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const [existing] = await tx.select().from(articles).where(and(
        eq(articles.id, articleId), eq(articles.organizationId, organization.id),
      )).limit(1);
      if (!existing) throw new NotFoundException("Article not found");
      if (action === "submit_for_review" && !["owner", "admin", "editor"].includes(organization.role) && existing.authorId !== userId) {
        throw new NotFoundException("Article not found");
      }
      const nextStatus = nextArticleStatus(existing.status as ArticleStatus, action);
      if (!nextStatus) throw new BadRequestException("This editorial status transition is not allowed");
      const [article] = await tx.update(articles).set({
        status: nextStatus,
        ...(nextStatus === "published" ? { publishedAt: new Date() } : {}),
        updatedAt: new Date(),
      }).where(eq(articles.id, articleId)).returning();
      await appendRevision(tx, article, userId);
      return { article };
    });
  }
}
