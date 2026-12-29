import { Global, Injectable, Module, OnModuleDestroy } from "@nestjs/common";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  readonly pool: Pool;
  readonly db: NodePgDatabase<typeof schema>;

  constructor() {
    try {
      if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is not configured");
      }
      this.pool = new Pool({ connectionString: process.env.DATABASE_URL });
      this.db = drizzle(this.pool, { schema });
    } catch {
      console.warn("[AI Studio] Database not connected — using mock");
      this.pool = {
        query: async () => ({ rows: [] }),
        connect: async () => ({ query: async () => ({ rows: [] }), release: () => {} }),
        end: async () => {},
      } as unknown as Pool;
      const noOp = {
        findMany: async () => [],
        findFirst: async () => null,
        findUnique: async () => null,
        create: async (d?: { data?: unknown }) => d?.data ?? {},
        update: async (d?: { data?: unknown }) => d?.data ?? {},
        delete: async () => ({}),
      };
      this.db = new Proxy({} as NodePgDatabase<typeof schema>, {
        get: (_, prop) =>
          prop === "query"
            ? new Proxy({}, { get: () => noOp })
            : async () => [],
      });
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}

@Global()
@Module({ providers: [DatabaseService], exports: [DatabaseService] })
export class DatabaseModule {}
