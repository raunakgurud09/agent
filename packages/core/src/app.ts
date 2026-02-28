import { Hono } from "hono";
import { createUsersRoutes } from "./modules/users/users.routes";
import { createUsersRepository } from "./modules/users/users.repository";
import { createUsersService } from "./modules/users/users.service";

export function createApp(): Hono {
  const app = new Hono();

  const usersRepository = createUsersRepository();
  const usersService = createUsersService(usersRepository);

  app.get("/health", (c) => c.json({ ok: true }));
  app.route("/users", createUsersRoutes(usersService));

  return app;
}
