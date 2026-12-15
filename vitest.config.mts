import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${import.meta.dirname}/` },
      // `server-only` throws outside Next's react-server build; tests run in plain Node.
      { find: /^server-only$/, replacement: path.join(import.meta.dirname, "tests/stubs/server-only.ts") },
    ],
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    globalSetup: ["tests/helpers/globalSetup.ts"],
    setupFiles: ["tests/helpers/setupEnv.ts"],
    // Integration tests share one test database: run files one at a time.
    fileParallelism: false,
    testTimeout: 20_000,
    restoreMocks: true,
  },
});
