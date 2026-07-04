import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./vitest.setup.ts"],
    // These are integration tests hitting a real, connection-limited
    // Postgres instance — run test files sequentially rather than in
    // parallel workers to avoid exhausting/racing the connection pool.
    fileParallelism: false,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "server-only": path.resolve(__dirname, "./vitest-empty-module.ts"),
    },
  },
});
