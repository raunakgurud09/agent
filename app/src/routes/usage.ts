import { Hono } from "hono";
import { UsageGuard } from "../services/usage-guard.js";
import { NotFoundError, QuotaExceededError, ValidationError } from "../domain/errors.js";

function mapError(error: unknown): { status: number; body: { error: string } } {
  if (error instanceof ValidationError) {
    return { status: 400, body: { error: error.message } };
  }
  if (error instanceof NotFoundError) {
    return { status: 404, body: { error: error.message } };
  }
  if (error instanceof QuotaExceededError) {
    return { status: 429, body: { error: error.message } };
  }

  return { status: 500, body: { error: "Internal server error" } };
}

export function createUsageRoutes(guard: UsageGuard): Hono {
  const route = new Hono();

  route.post("/consume", async (c) => {
    try {
      const body = await c.req.json<{ apiKeyId?: string; units?: number }>();
      const result = await guard.consume(body.apiKeyId ?? "", body.units ?? 1);
      return c.json(result, 200);
    } catch (error) {
      const mapped = mapError(error);
      return c.json(mapped.body, mapped.status as 400 | 404 | 429 | 500);
    }
  });

  return route;
}
