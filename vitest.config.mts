import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: { alias: { "@content": at("./content"), "@": at("./src") } },
  test: { include: ["tests/**/*.test.ts"] },
});
