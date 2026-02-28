import { env } from "./config/env";
import { createApp } from "./app";
import { pool } from "./db/client";

try {
  await pool.query("select 1");
  console.log("Database connection successful");

  const app = createApp();

  Bun.serve({
    port: env.port,
    fetch: app.fetch,
  });

  console.log(`API running at http://localhost:${env.port}`);
} catch (error) {
  console.error("Failed to start server");
  console.error("Reason:", error);
  await pool.end().catch(() => {});
  process.exit(1);
}
