CREATE TABLE "organization_audit_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "organization_id" uuid NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "actor_user_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "action" text NOT NULL,
  "target_membership_id" uuid REFERENCES "organization_memberships"("id") ON DELETE SET NULL,
  "details" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "organization_audit_logs_org_created_idx" ON "organization_audit_logs" USING btree ("organization_id", "created_at" DESC);
--> statement-breakpoint
CREATE UNIQUE INDEX "organization_memberships_one_active_owner_idx" ON "organization_memberships" USING btree ("organization_id") WHERE "role" = 'owner' AND "status" = 'active';
--> statement-breakpoint
ALTER TABLE "organization_audit_logs" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "organization_audit_logs" FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "organization_audit_logs_tenant_isolation" ON "organization_audit_logs"
  USING ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid)
  WITH CHECK ("organization_id" = nullif(current_setting('app.current_organization_id', true), '')::uuid);
