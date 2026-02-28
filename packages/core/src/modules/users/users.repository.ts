import { eq } from "drizzle-orm";
import { db } from "../../db/client";
import { usersTable } from "../../db/schema";
import type { CreateUserInput, UpdateUserInput } from "./users.types";

export function createUsersRepository() {
  const create = async (input: CreateUserInput) => {
    const [created] = await db
      .insert(usersTable)
      .values(input)
      .returning();

    return created;
  };

  const findAll = async () => db.select().from(usersTable);

  const findById = async (id: number) => {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
    return user ?? null;
  };

  const updateById = async (id: number, input: UpdateUserInput) => {
    const [updated] = await db
      .update(usersTable)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(usersTable.id, id))
      .returning();

    return updated ?? null;
  };

  const deleteById = async (id: number): Promise<boolean> => {
    const rows = await db.delete(usersTable).where(eq(usersTable.id, id)).returning({ id: usersTable.id });
    return rows.length > 0;
  };

  return {
    create,
    findAll,
    findById,
    updateById,
    deleteById
  };
}

export type UsersRepository = ReturnType<typeof createUsersRepository>;
