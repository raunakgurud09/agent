import type { Context } from "hono";
import { AppError } from "./errors";

export function handleHttpError(c: Context, error: unknown) {
  if (error instanceof AppError) {
    return c.json({ error: error.message }, error.statusCode as 400 | 404 | 409);
  }

  console.error(error);
  return c.json({ error: "Internal server error" }, 500);
}
