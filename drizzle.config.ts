import { defineConfig } from "drizzle-kit";

// "npm run tables" compares the schema with the last version and writes the SQL for the difference.
export default defineConfig({ dialect: "postgresql", schema: "./src/db/schema.ts", out: "./drizzle" });
