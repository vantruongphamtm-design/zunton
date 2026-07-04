import "server-only";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Recycle idle connections quickly rather than holding them open —
    // some local/managed Postgres setups close idle connections server-side,
    // which otherwise surfaces as "Connection terminated unexpectedly" on
    // the next query that happens to reuse a now-dead pooled connection.
    idleTimeoutMillis: 10_000,
  });
  // Without this handler, an error on an idle pooled client (e.g. the
  // server closing it) is an unhandled 'error' event and crashes the
  // Node process instead of just failing the next query that needs a
  // new connection.
  pool.on("error", (err) => {
    console.error("Postgres pool idle client error", err);
  });

  const adapter = new PrismaPg(pool);
  const client = new PrismaClient({ adapter });

  // Retry a few times on a transient "server closed the connection" error
  // (P1017). Postgres connection poolers/proxies can drop a pooled
  // connection between queries; the query itself is safe to retry since it
  // never ran. A short backoff gives a still-recovering pool/proxy a beat
  // before the next attempt instead of immediately hitting the same issue.
  const MAX_ATTEMPTS = 3;
  return client.$extends({
    query: {
      async $allOperations({ args, query }) {
        for (let attempt = 1; ; attempt++) {
          try {
            return await query(args);
          } catch (error) {
            const code = (error as { code?: string }).code;
            if (code !== "P1017" || attempt >= MAX_ATTEMPTS) throw error;
            await new Promise((resolve) => setTimeout(resolve, 100 * attempt));
          }
        }
      },
    },
  }) as unknown as PrismaClient;
}

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
