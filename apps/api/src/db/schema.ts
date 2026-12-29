import { sql } from "drizzle-orm";
import { check, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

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
  id: uuid("id").defaultRandom().primaryKey(), organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  title: text("title").notNull(), slug: text("slug").notNull(), summary: text("summary").notNull().default(""),
  status: text("status").notNull().default("draft"), locale: text("locale").notNull().default("en"),
  publishedAt: timestamp("published_at", { withTimezone: true }), createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  organizationSlugLocaleUnique: uniqueIndex("articles_org_slug_locale_unique").on(table.organizationId, table.slug, table.locale),
  statusCheck: check("articles_status_check", sql.raw("status IN ('draft', 'in_review', 'approved', 'scheduled', 'published', 'archived')")),
  localeCheck: check("articles_locale_check", sql.raw("locale IN ('en', 'ar')")),
}));

export const organizationAuditLogs = pgTable("organization_audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  actorUserId: uuid("actor_user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  targetMembershipId: uuid("target_membership_id").references(() => organizationMemberships.id, { onDelete: "set null" }),
  details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
