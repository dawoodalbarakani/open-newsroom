CREATE TABLE "media_assets" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "uploaded_by" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "filename" text NOT NULL,
  "mime_type" text NOT NULL,
  "byte_size" integer NOT NULL,
  "storage_key" text NOT NULL,
  "alt_text" text DEFAULT '' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "media_assets_mime_type_check" CHECK ("mime_type" IN ('image/jpeg', 'image/png', 'image/gif', 'image/webp')),
  CONSTRAINT "media_assets_byte_size_check" CHECK ("byte_size" > 0 AND "byte_size" <= 8388608)
);
--> statement-breakpoint
CREATE UNIQUE INDEX "media_assets_storage_key_unique" ON "media_assets" USING btree ("storage_key");
--> statement-breakpoint
CREATE INDEX "media_assets_org_created_idx" ON "media_assets" USING btree ("organization_id", "created_at");
--> statement-breakpoint
CREATE TABLE "article_media" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "article_id" uuid NOT NULL REFERENCES "articles"("id") ON DELETE CASCADE,
  "media_id" uuid NOT NULL REFERENCES "media_assets"("id") ON DELETE CASCADE,
  "position" integer DEFAULT 0 NOT NULL,
  "alt_text" text DEFAULT '' NOT NULL,
  "caption" text DEFAULT '' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "article_media_article_asset_unique" ON "article_media" USING btree ("article_id", "media_id");
--> statement-breakpoint
CREATE INDEX "article_media_org_article_idx" ON "article_media" USING btree ("organization_id", "article_id");
--> statement-breakpoint
ALTER TABLE "media_assets" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "media_assets" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "media_assets_organization_isolation" ON "media_assets"
  USING ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid)
  WITH CHECK ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid);
--> statement-breakpoint
ALTER TABLE "article_media" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "article_media" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "article_media_organization_isolation" ON "article_media"
  USING ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid)
  WITH CHECK ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid);
