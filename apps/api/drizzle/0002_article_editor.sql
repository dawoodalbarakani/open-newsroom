ALTER TABLE "articles" ADD COLUMN "author_id" uuid REFERENCES "users"("id") ON DELETE SET NULL;
--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "body" text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;
--> statement-breakpoint
CREATE INDEX "articles_org_updated_idx" ON "articles" USING btree ("organization_id", "updated_at");
--> statement-breakpoint
CREATE TABLE "article_revisions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "article_id" uuid NOT NULL REFERENCES "articles"("id") ON DELETE CASCADE,
  "version" integer NOT NULL,
  "title" text NOT NULL,
  "slug" text NOT NULL,
  "summary" text NOT NULL,
  "body" text NOT NULL,
  "status" text NOT NULL,
  "created_by" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "article_revisions_article_version_unique" ON "article_revisions" USING btree ("article_id", "version");
--> statement-breakpoint
CREATE INDEX "article_revisions_org_created_idx" ON "article_revisions" USING btree ("organization_id", "created_at");
--> statement-breakpoint
ALTER TABLE "article_revisions" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "article_revisions" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "article_revisions_organization_isolation" ON "article_revisions"
  USING ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid)
  WITH CHECK ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid);
