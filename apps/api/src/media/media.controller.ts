import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException,
  Param, Post, Req, UseGuards,
} from "@nestjs/common";
import { and, desc, eq } from "drizzle-orm";
import { AuthenticatedRequest, JwtAuthGuard } from "../auth/auth.guard";
import { DatabaseService } from "../db/database.module";
import { articleMedia, articles, mediaAssets } from "../db/schema";
import { CurrentOrganization, OrganizationAccessGuard, RequireOrganizationAction } from "../tenancy/organization-access";
import { decodeImagePayload, detectImageMime, normalizeMediaFilename } from "./media-validation";
import { MediaStorageService } from "./media-storage.service";

type OrganizationContext = { id: string };
type UploadBody = { filename?: string; mimeType?: string; data?: string; altText?: string };

@Controller("organizations/:organizationId/media")
@UseGuards(JwtAuthGuard, OrganizationAccessGuard)
export class MediaController {
  constructor(private readonly database: DatabaseService, private readonly storage: MediaStorageService) {}

  @Get()
  @RequireOrganizationAction("media.read")
  async list(@CurrentOrganization() organization: OrganizationContext) {
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const assets = await tx.select().from(mediaAssets)
        .where(eq(mediaAssets.organizationId, organization.id))
        .orderBy(desc(mediaAssets.createdAt)).limit(100);
      const links = await tx.select({
        mediaId: articleMedia.mediaId, articleId: articles.id, title: articles.title,
        altText: articleMedia.altText, caption: articleMedia.caption, position: articleMedia.position,
      }).from(articleMedia).innerJoin(articles, eq(articles.id, articleMedia.articleId))
        .where(eq(articleMedia.organizationId, organization.id));
      return { media: assets.map((asset: typeof mediaAssets.$inferSelect) => ({
        ...asset,
        articles: links.filter((link: { mediaId: string }) => link.mediaId === asset.id),
      })) };
    });
  }

  @Post()
  @RequireOrganizationAction("media.upload")
  async upload(
    @CurrentOrganization() organization: OrganizationContext,
    @Req() request: AuthenticatedRequest,
    @Body() body: UploadBody,
  ) {
    let bytes: Buffer;
    try {
      bytes = decodeImagePayload(body.data ?? "");
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "Invalid image payload");
    }
    const detectedMime = detectImageMime(bytes);
    if (!detectedMime || detectedMime !== body.mimeType) {
      throw new BadRequestException("Only verified JPEG, PNG, GIF and WebP images are supported");
    }
    const filename = normalizeMediaFilename(body.filename ?? "upload");
    const altText = (body.altText ?? "").trim().slice(0, 300);
    const storageKey = await this.storage.write(bytes);
    try {
      const asset = await this.database.withOrganizationScope(organization.id, async (tx) => {
        const [created] = await tx.insert(mediaAssets).values({
          organizationId: organization.id, uploadedBy: request.user!.id, filename,
          mimeType: detectedMime, byteSize: bytes.length, storageKey, altText,
        }).returning();
        return created;
      });
      return { asset };
    } catch (error) {
      await this.storage.remove(storageKey);
      throw error;
    }
  }

  @Get(":mediaId/content")
  @RequireOrganizationAction("media.read")
  async content(@CurrentOrganization() organization: OrganizationContext, @Param("mediaId") mediaId: string) {
    const asset = await this.database.withOrganizationScope(organization.id, async (tx) => {
      const [item] = await tx.select({ storageKey: mediaAssets.storageKey, mimeType: mediaAssets.mimeType })
        .from(mediaAssets).where(and(eq(mediaAssets.id, mediaId), eq(mediaAssets.organizationId, organization.id))).limit(1);
      return item;
    });
    if (!asset) throw new NotFoundException("Media asset not found");
    const bytes = await this.storage.read(asset.storageKey).catch(() => null);
    if (!bytes) throw new NotFoundException("Media content is unavailable");
    return { mimeType: asset.mimeType, data: bytes.toString("base64") };
  }

  @Post(":mediaId/attach")
  @RequireOrganizationAction("media.attach")
  async attach(
    @CurrentOrganization() organization: OrganizationContext,
    @Param("mediaId") mediaId: string,
    @Body() body: { articleId?: string; altText?: string; caption?: string; position?: number },
  ) {
    if (!body.articleId) throw new BadRequestException("Article ID is required");
    return this.database.withOrganizationScope(organization.id, async (tx) => {
      const [asset] = await tx.select({ id: mediaAssets.id }).from(mediaAssets).where(and(
        eq(mediaAssets.id, mediaId), eq(mediaAssets.organizationId, organization.id),
      )).limit(1);
      const [article] = await tx.select({ id: articles.id }).from(articles).where(and(
        eq(articles.id, body.articleId!), eq(articles.organizationId, organization.id),
      )).limit(1);
      if (!asset || !article) throw new NotFoundException("Article or media asset not found in this newsroom");
      try {
        const [link] = await tx.insert(articleMedia).values({
          organizationId: organization.id, articleId: article.id, mediaId: asset.id,
          altText: (body.altText ?? "").trim().slice(0, 300),
          caption: (body.caption ?? "").trim().slice(0, 500),
          position: Number.isInteger(body.position) ? Math.max(0, Math.min(body.position!, 1000)) : 0,
        }).returning();
        return { link };
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        if (message.includes("article_media_article_asset_unique")) throw new ConflictException("This asset is already attached to the article");
        throw error;
      }
    });
  }

  @Delete(":mediaId/attach/:articleId")
  @RequireOrganizationAction("media.attach")
  async detach(
    @CurrentOrganization() organization: OrganizationContext,
    @Param("mediaId") mediaId: string,
    @Param("articleId") articleId: string,
  ) {
    const [deleted] = await this.database.withOrganizationScope(organization.id, async (tx) => tx.delete(articleMedia)
      .where(and(
        eq(articleMedia.organizationId, organization.id),
        eq(articleMedia.mediaId, mediaId),
        eq(articleMedia.articleId, articleId),
      )).returning({ id: articleMedia.id }));
    if (!deleted) throw new NotFoundException("Media attachment not found");
    return { success: true };
  }
}
