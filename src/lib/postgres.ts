import { Pool } from "pg";
import { getDatabaseUrl } from "@/lib/env";

declare global {
  var __postgresPool: Pool | undefined;
}

export function getPostgresPool() {
  if (!global.__postgresPool) {
    global.__postgresPool = new Pool({
      connectionString: getDatabaseUrl(),
    });
  }

  return global.__postgresPool;
}
