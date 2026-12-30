CREATE TABLE "categories" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "description" text DEFAULT '' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "categories_name_length_check" CHECK (char_length("name") BETWEEN 1 AND 80),
  CONSTRAINT "categories_slug_check" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  CONSTRAINT "categories_description_length_check" CHECK (char_length("description") <= 240)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "categories_org_slug_unique" ON "categories" USING btree ("organization_id", "slug");
--> statement-breakpoint
CREATE INDEX "categories_org_name_idx" ON "categories" USING btree ("organization_id", "name");
--> statement-breakpoint
CREATE TABLE "article_categories" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "article_id" uuid NOT NULL REFERENCES "articles"("id") ON DELETE CASCADE,
  "category_id" uuid NOT NULL REFERENCES "categories"("id") ON DELETE CASCADE,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "article_categories_article_category_unique" ON "article_categories" USING btree ("article_id", "category_id");
--> statement-breakpoint
CREATE INDEX "article_categories_org_category_idx" ON "article_categories" USING btree ("organization_id", "category_id");
--> statement-breakpoint
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "categories" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "categories_organization_isolation" ON "categories"
  USING ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid)
  WITH CHECK ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid);
--> statement-breakpoint
ALTER TABLE "article_categories" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "article_categories" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "article_categories_organization_isolation" ON "article_categories"
  USING ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid)
  WITH CHECK ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid);
