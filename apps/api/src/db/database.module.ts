import { Global, Injectable, Module, OnModuleDestroy } from "@nestjs/common";
import { sql } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  readonly pool: Pool;
  readonly db: NodePgDatabase<typeof schema>;

  constructor() {
    try {
      if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
      this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
      this.db = drizzle(this.pool, { schema });
    } catch {
      console.warn("[Open Newsroom] Database is not configured; database operations will be unavailable");
      this.pool = {
        query: async () => ({ rows: [] }),
        connect: async () => ({ query: async () => ({ rows: [] }), release: () => {} }),
        end: async () => {},
      } as unknown as Pool;
      this.db = new Proxy({} as NodePgDatabase<typeof schema>, {
        get: () => async () => [],
      });
    }
  }

  async withOrganizationScope<T>(organizationId: string, operation: (tx: any) => Promise<T>): Promise<T> {
    return this.db.transaction(async (tx) => {
      await tx.execute(sql`SELECT set_config('app.current_organization_id', ${organizationId}, true)`);
      return operation(tx);
    });
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}

@Global()
@Module({ providers: [DatabaseService], exports: [DatabaseService] })
export class DatabaseModule {}
