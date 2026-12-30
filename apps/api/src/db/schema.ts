import { sql } from "drizzle-orm";
import { check, index, pgTable, text, timestamp, uniqueIndex, uuid, integer } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(), email: text("email").notNull().unique(), passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(), status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(), updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({ statusCheck: check("users_status_check", sql.raw("status IN ('active', 'pending', 'suspended')")) }));

export const organizations = pgTable("organizations", {
  id: uuid("id").defaultRandom().primaryKey(), name: text("name").notNull(), slug: text("slug").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const organizationMemberships = pgTable("organization_memberships", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("author"), status: text("status").notNull().default("invited"),
  invitedBy: uuid("invited_by").references(() => users.id, { onDelete: "set null" }),
  joinedAt: timestamp("joined_at", { withTimezone: true }), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  organizationUserUnique: uniqueIndex("organization_memberships_org_user_unique").on(table.organizationId, table.userId),
  roleCheck: check("organization_memberships_role_check", sql.raw("role IN ('owner', 'admin', 'editor', 'author', 'viewer')")),
  statusCheck: check("organization_memberships_status_check", sql.raw("status IN ('invited', 'active', 'suspended')")),
}));

export const articles = pgTable("articles", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
  title: text("title").notNull(), slug: text("slug").notNull(), summary: text("summary").notNull().default(""),
  body: text("body").notNull().default(""),
  status: text("status").notNull().default("draft"), locale: text("locale").notNull().default("en"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  organizationSlugLocaleUnique: uniqueIndex("articles_org_slug_locale_unique").on(table.organizationId, table.slug, table.locale),
  organizationUpdatedIndex: index("articles_org_updated_idx").on(table.organizationId, table.updatedAt),
  statusCheck: check("articles_status_check", sql.raw("status IN ('draft', 'in_review', 'approved', 'scheduled', 'published', 'archived')")),
  localeCheck: check("articles_locale_check", sql.raw("locale IN ('en', 'ar')")),
}));

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  description: text("description").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  organizationSlugUnique: uniqueIndex("categories_org_slug_unique").on(table.organizationId, table.slug),
  organizationNameIndex: index("categories_org_name_idx").on(table.organizationId, table.name),
  nameLengthCheck: check("categories_name_length_check", sql.raw("char_length(name) BETWEEN 1 AND 80")),
  slugCheck: check("categories_slug_check", sql.raw("slug ~ '^[a-z0-9]+(-[a-z0-9]+)*
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  articleId: uuid("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  title: text("title").notNull(), slug: text("slug").notNull(), summary: text("summary").notNull(),
  body: text("body").notNull(), status: text("status").notNull(),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  articleVersionUnique: uniqueIndex("article_revisions_article_version_unique").on(table.articleId, table.version),
  organizationCreatedIndex: index("article_revisions_org_created_idx").on(table.organizationId, table.createdAt),
}));

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  byteSize: integer("byte_size").notNull(),
  storageKey: text("storage_key").notNull().unique(),
  altText: text("alt_text").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  organizationCreatedIndex: index("media_assets_org_created_idx").on(table.organizationId, table.createdAt),
  mimeTypeCheck: check("media_assets_mime_type_check", sql.raw("mime_type IN ('image/jpeg', 'image/png', 'image/gif', 'image/webp')")),
  byteSizeCheck: check("media_assets_byte_size_check", sql.raw("byte_size > 0 AND byte_size <= 8388608")),
}));

export const articleMedia = pgTable("article_media", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  articleId: uuid("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
  mediaId: uuid("media_id").notNull().references(() => mediaAssets.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(0),
  altText: text("alt_text").notNull().default(""),
  caption: text("caption").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  articleMediaUnique: uniqueIndex("article_media_article_asset_unique").on(table.articleId, table.mediaId),
  organizationArticleIndex: index("article_media_org_article_idx").on(table.organizationId, table.articleId),
}));
")),
  descriptionLengthCheck: check("categories_description_length_check", sql.raw("char_length(description) <= 240")),
}));

export const articleCategories = pgTable("article_categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  articleId: uuid("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
  categoryId: uuid("category_id").notNull().references(() => categories.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  articleCategoryUnique: uniqueIndex("article_categories_article_category_unique").on(table.articleId, table.categoryId),
  organizationCategoryIndex: index("article_categories_org_category_idx").on(table.organizationId, table.categoryId),
}));

export const articleRevisions = pgTable("article_revisions", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  articleId: uuid("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  title: text("title").notNull(), slug: text("slug").notNull(), summary: text("summary").notNull(),
  body: text("body").notNull(), status: text("status").notNull(),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  articleVersionUnique: uniqueIndex("article_revisions_article_version_unique").on(table.articleId, table.version),
  organizationCreatedIndex: index("article_revisions_org_created_idx").on(table.organizationId, table.createdAt),
}));

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  byteSize: integer("byte_size").notNull(),
  storageKey: text("storage_key").notNull().unique(),
  altText: text("alt_text").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  organizationCreatedIndex: index("media_assets_org_created_idx").on(table.organizationId, table.createdAt),
  mimeTypeCheck: check("media_assets_mime_type_check", sql.raw("mime_type IN ('image/jpeg', 'image/png', 'image/gif', 'image/webp')")),
  byteSizeCheck: check("media_assets_byte_size_check", sql.raw("byte_size > 0 AND byte_size <= 8388608")),
}));

export const articleMedia = pgTable("article_media", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  articleId: uuid("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
  mediaId: uuid("media_id").notNull().references(() => mediaAssets.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(0),
  altText: text("alt_text").notNull().default(""),
  caption: text("caption").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  articleMediaUnique: uniqueIndex("article_media_article_asset_unique").on(table.articleId, table.mediaId),
  organizationArticleIndex: index("article_media_org_article_idx").on(table.organizationId, table.articleId),
}));
