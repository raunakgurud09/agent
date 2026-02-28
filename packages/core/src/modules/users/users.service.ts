import { DatabaseError } from "pg";
import { ConflictError, NotFoundError } from "../../common/errors";
import type { UsersRepository } from "./users.repository";
import type { CreateUserInput, UpdateUserInput, UserDto } from "./users.types";

function toDto(user: {
  id: number;
  age: number;
  first_name: string;
  last_name: string | null;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}): UserDto {
  return {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    age: user.age,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function createUsersService(repository: UsersRepository) {
  const create = async (input: CreateUserInput): Promise<UserDto> => {
    try {
      const user = await repository.create(input);
      return toDto(user);
    } catch (error) {
      if (error instanceof DatabaseError && error.code === "23505") {
        throw new ConflictError("email already exists");
      }
      throw error;
    }
  };

  const findAll = async (): Promise<UserDto[]> => {
    const users = await repository.findAll();
    return users.map(toDto);
  };

  const findById = async (id: number): Promise<UserDto> => {
    const user = await repository.findById(id);
    if (!user) {
      throw new NotFoundError("user not found");
    }
    return toDto(user);
  };

  const updateById = async (
    id: number,
    input: UpdateUserInput,
  ): Promise<UserDto> => {
    try {
      const user = await repository.updateById(id, input);
      if (!user) {
        throw new NotFoundError("user not found");
      }
      return toDto(user);
    } catch (error) {
      if (error instanceof DatabaseError && error.code === "23505") {
        throw new ConflictError("email already exists");
      }
      throw error;
    }
  };

  const deleteById = async (id: number): Promise<void> => {
    const deleted = await repository.deleteById(id);
    if (!deleted) {
      throw new NotFoundError("user not found");
    }
  };

  return {
    create,
    findAll,
    findById,
    updateById,
    deleteById,
  };
}

export type UsersService = ReturnType<typeof createUsersService>;
