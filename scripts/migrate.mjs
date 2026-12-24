// Runs before every build on Vercel. Only the live version may change the tables.
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";

if (process.env.VERCEL_ENV !== "production") {
  console.log("Not the live version, so the tables stay as they are.");
} else {
  if (!process.env.DATABASE_URL_UNPOOLED) throw new Error("DATABASE_URL_UNPOOLED is missing");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED });
  try {
    await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
    console.log("The tables are up to date.");
  } finally {
    await pool.end();
  }
}
