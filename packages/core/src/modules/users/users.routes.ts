import { Hono } from "hono";
import { handleHttpError } from "../../common/http";
import type { UsersService } from "./users.service";
import {
  parseCreateUserInput,
  parseUpdateUserInput,
  parseUserId,
} from "./users.validation";

export function createUsersRoutes(usersService: UsersService): Hono {
  const route = new Hono();

  route.post("/", async (c) => {
    try {
      const body = await c.req.json();
      const input = parseCreateUserInput(body);
      const user = await usersService.create(input);
      return c.json(user, 201);
    } catch (error) {
      return handleHttpError(c, error);
    }
  });

  route.get("/", async (c) => {
    try {
      const users = await usersService.findAll();
      return c.json(users);
    } catch (error) {
      return handleHttpError(c, error);
    }
  });

  route.get("/:id", async (c) => {
    try {
      const id = parseUserId(c.req.param("id"));
      const user = await usersService.findById(id);
      return c.json(user);
    } catch (error) {
      return handleHttpError(c, error);
    }
  });

  route.patch("/:id", async (c) => {
    try {
      const id = parseUserId(c.req.param("id"));
      const body = await c.req.json();
      const input = parseUpdateUserInput(body);
      const user = await usersService.updateById(id, input);
      return c.json(user);
    } catch (error) {
      return handleHttpError(c, error);
    }
  });

  route.delete("/:id", async (c) => {
    try {
      const id = parseUserId(c.req.param("id"));
      await usersService.deleteById(id);
      return c.body(null, 204);
    } catch (error) {
      return handleHttpError(c, error);
    }
  });

  return route;
}
