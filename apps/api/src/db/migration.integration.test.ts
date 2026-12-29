import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { sql } from "drizzle-orm";
import { Pool } from "pg";
import { articles, organizationAuditLogs, organizations } from "./schema";

const databaseUrl = process.env.DATABASE_URL;

describe.skipIf(!databaseUrl)("PostgreSQL migrations", () => {
  let pool: Pool;
  let db: ReturnType<typeof drizzle>;
  let testRoleCreated = false;

  beforeAll(async () => {
    pool = new Pool({ connectionString: databaseUrl });
    db = drizzle(pool);
    await migrate(db, { migrationsFolder: "./drizzle" });
  });

  afterAll(async () => {
    if (testRoleCreated) {
      await pool.query("DROP OWNED BY newsroom_app_test");
      await pool.query("DROP ROLE newsroom_app_test");
    }
    await pool.end();
  });

  it("enforces organization-scoped article slugs and supported locales", async () => {
    const [alpha] = await db.insert(organizations).values({ name: "Alpha", slug: "alpha" }).returning();
    const [beta] = await db.insert(organizations).values({ name: "Beta", slug: "beta" }).returning();

    await db.insert(articles).values({ organizationId: alpha.id, title: "Alpha story", slug: "same-story", locale: "en" });
    await expect(db.insert(articles).values({ organizationId: alpha.id, title: "Duplicate", slug: "same-story", locale: "en" })).rejects.toThrow();
    await db.insert(articles).values({ organizationId: beta.id, title: "Beta story", slug: "same-story", locale: "en" });
    await expect(db.insert(articles).values({ organizationId: alpha.id, title: "Unsupported", slug: "unsupported", locale: "fr" })).rejects.toThrow();
  });

  it("enforces row-level tenant isolation for a non-superuser application role", async () => {
    const [alpha] = await db.insert(organizations).values({ name: "RLS Alpha", slug: "rls-alpha" }).returning();
    const [beta] = await db.insert(organizations).values({ name: "RLS Beta", slug: "rls-beta" }).returning();
    await db.insert(articles).values([
      { organizationId: alpha.id, title: "Visible", slug: "visible", locale: "en" },
      { organizationId: beta.id, title: "Hidden", slug: "hidden", locale: "en" },
    ]);    await db.insert(organizationAuditLogs).values([
      { organizationId: alpha.id, action: "test.alpha" },
      { organizationId: beta.id, action: "test.beta" },
    ]);

    await pool.query("CREATE ROLE newsroom_app_test NOLOGIN");
    testRoleCreated = true;
    await pool.query("GRANT USAGE ON SCHEMA public TO newsroom_app_test");
    await pool.query("GRANT SELECT, INSERT ON articles, organization_audit_logs TO newsroom_app_test");

    const visible = await db.transaction(async (tx) => {
      await tx.execute(sql`SET LOCAL ROLE newsroom_app_test`);
      await tx.execute(sql`SELECT set_config('app.current_organization_id', ${alpha.id}, true)`);
      return tx.select({ id: articles.id }).from(articles);
    });
    expect(visible).toHaveLength(1);

    const visibleAuditEvents = await db.transaction(async (tx) => {
      await tx.execute(sql`SET LOCAL ROLE newsroom_app_test`);
      await tx.execute(sql`SELECT set_config('app.current_organization_id', ${alpha.id}, true)`);
      return tx.select({ action: organizationAuditLogs.action }).from(organizationAuditLogs);
    });
    expect(visibleAuditEvents.map((event) => event.action)).toEqual(["test.alpha"]);

    const withoutTenantContext = await db.transaction(async (tx) => {
      await tx.execute(sql`SET LOCAL ROLE newsroom_app_test`);
      return tx.select({ id: articles.id }).from(articles);
    });
    expect(withoutTenantContext).toHaveLength(0);

    const withoutAuditTenantContext = await db.transaction(async (tx) => {
      await tx.execute(sql`SET LOCAL ROLE newsroom_app_test`);
      return tx.select({ id: organizationAuditLogs.id }).from(organizationAuditLogs);
    });
    expect(withoutAuditTenantContext).toHaveLength(0);

    await expect(db.transaction(async (tx) => {
      await tx.execute(sql`SET LOCAL ROLE newsroom_app_test`);
      await tx.execute(sql`SELECT set_config('app.current_organization_id', ${alpha.id}, true)`);
      await tx.insert(articles).values({ organizationId: beta.id, title: "Cross tenant write", slug: "cross-tenant", locale: "en" });
    })).rejects.toThrow();

    await expect(db.transaction(async (tx) => {
      await tx.execute(sql`SET LOCAL ROLE newsroom_app_test`);
      await tx.execute(sql`SELECT set_config('app.current_organization_id', ${alpha.id}, true)`);
      await tx.insert(organizationAuditLogs).values({ organizationId: beta.id, action: "cross-tenant.audit" });
    })).rejects.toThrow();
  });
});
