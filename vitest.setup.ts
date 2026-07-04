import "dotenv/config";
import { afterAll } from "vitest";
import { db } from "@/server/db";

// Each test file gets its own module registry, so `db` (and the pg.Pool it
// wraps) is a fresh instance per file, not a singleton shared across the
// run. Without closing it here, connections from already-finished files
// stay open until the whole process exits, and a 10-file run can exceed
// the local dev database's connection cap partway through.
afterAll(async () => {
  await db.$disconnect();
});
