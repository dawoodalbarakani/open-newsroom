import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { articles, organizations } from "./schema";

const databaseUrl = process.env.DATABASE_URL;

describe.skipIf(!databaseUrl)("PostgreSQL migrations", () => {
  let pool: Pool;
  let db: ReturnType<typeof drizzle>;

  beforeAll(async () => {
    pool = new Pool({ connectionString: databaseUrl });
    db = drizzle(pool);
    await migrate(db, { migrationsFolder: "./drizzle" });
  });

  afterAll(async () => {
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
});
