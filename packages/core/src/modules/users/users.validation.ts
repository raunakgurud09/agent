import { ValidationError } from "../../common/errors";
import type { CreateUserInput, UpdateUserInput } from "./users.types";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function parseCreateUserInput(payload: unknown): CreateUserInput {
  if (!payload || typeof payload !== "object") {
    throw new ValidationError("Body must be a JSON object");
  }

  const input = payload as Record<string, unknown>;

  if (!isNonEmptyString(input.first_name)) {
    throw new ValidationError("first_name is required");
  }
  if (input.last_name !== undefined && !isNonEmptyString(input.last_name)) {
    throw new ValidationError("last_name must be a non-empty string");
  }
  if (!Number.isInteger(input.age) || Number(input.age) <= 0) {
    throw new ValidationError("age must be a positive integer");
  }
  if (!isNonEmptyString(input.email) || !isValidEmail(input.email)) {
    throw new ValidationError("email must be valid");
  }

  return {
    first_name: input.first_name.trim(),
    last_name:
      input.last_name !== undefined
        ? String(input.last_name).trim()
        : undefined,
    age: Number(input.age),
    email: input.email.trim().toLowerCase(),
  };
}

export function parseUpdateUserInput(payload: unknown): UpdateUserInput {
  if (!payload || typeof payload !== "object") {
    throw new ValidationError("Body must be a JSON object");
  }

  const input = payload as Record<string, unknown>;
  const output: UpdateUserInput = {};

  if (input.first_name !== undefined) {
    if (!isNonEmptyString(input.first_name)) {
      throw new ValidationError("first_name must be a non-empty string");
    }
    output.first_name = input.first_name.trim();
  }

  if (input.last_name !== undefined) {
    if (!isNonEmptyString(input.last_name)) {
      throw new ValidationError("last_name must be a non-empty string");
    }
    output.last_name = input.last_name.trim();
  }

  if (input.age !== undefined) {
    if (!Number.isInteger(input.age) || Number(input.age) <= 0) {
      throw new ValidationError("age must be a positive integer");
    }
    output.age = Number(input.age);
  }

  if (input.email !== undefined) {
    if (!isNonEmptyString(input.email) || !isValidEmail(input.email)) {
      throw new ValidationError("email must be valid");
    }
    output.email = input.email.trim().toLowerCase();
  }

  if (Object.keys(output).length === 0) {
    throw new ValidationError(
      "At least one field is required: first_name, last_name, age, email",
    );
  }

  return output;
}

export function parseUserId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError("id must be a positive integer");
  }
  return id;
}
