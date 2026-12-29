CREATE TABLE "organizations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "organizations_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "articles" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "title" text NOT NULL,
  "slug" text NOT NULL,
  "summary" text DEFAULT '' NOT NULL,
  "status" text DEFAULT 'draft' NOT NULL,
  "locale" text DEFAULT 'en' NOT NULL,
  "published_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "articles_status_check" CHECK ("status" IN ('draft', 'in_review', 'approved', 'scheduled', 'published', 'archived')),
  CONSTRAINT "articles_locale_check" CHECK ("locale" IN ('en', 'ar'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX "articles_org_slug_locale_unique" ON "articles" USING btree ("organization_id", "slug", "locale");
