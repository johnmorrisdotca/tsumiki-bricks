import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/*.test.ts"],
    testTimeout: 60_000,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.data.ts"],
      reporter: ["text", "html"],
      thresholds: { lines: 98, branches: 96, functions: 98, statements: 98 },
    },
  },
});
