import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@/": root,
      // "server-only" throws outside Next.js; tests run the same code directly.
      "server-only": fileURLToPath(new URL("./tests/server-only-stub.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    // Integration tests use an in-memory Postgres (PGlite), never a real database.
    env: { PGLITE_DIR: "memory://", DATABASE_URL: "" },
  },
});
