import { Hono } from "hono";
import { createApiKeyRoutes } from "./routes/api-keys.js";
import { createStatsRoutes } from "./routes/stats.js";
import { createUsageRoutes } from "./routes/usage.js";
import { UsageRepository } from "./repositories/usage-repository.js";
import { UsageGuard } from "./services/usage-guard.js";

export async function createApp(): Promise<Hono> {
  const repo = new UsageRepository();
  await repo.init();

  const guard = new UsageGuard(repo);

  const app = new Hono();

  app.get("/health", (c) => c.json({ ok: true }, 200));
  app.route("/api-keys", createApiKeyRoutes(guard));
  app.route("/usage", createUsageRoutes(guard));
  app.route("/stats", createStatsRoutes(guard));

  return app;
}
