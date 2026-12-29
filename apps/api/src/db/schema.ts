import { sql } from "drizzle-orm";
import { check, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const organizations = pgTable("organizations", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const articles = pgTable("articles", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  slug: text("slug").notNull(),
  summary: text("summary").notNull().default(""),
  status: text("status").notNull().default("draft"),
  locale: text("locale").notNull().default("en"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  organizationSlugLocaleUnique: uniqueIndex("articles_org_slug_locale_unique").on(table.organizationId, table.slug, table.locale),
  statusCheck: check("articles_status_check", sql`${table.status} in ('draft', 'in_review', 'approved', 'scheduled', 'published', 'archived')`),
  localeCheck: check("articles_locale_check", sql`${table.locale} in ('en', 'ar')`),
}));
