#!/usr/bin/env node
import { Command } from "commander";
import { createUser, deleteUser, getUser, listUsers, updateUser } from "./api.js";
import { getApiBaseUrl } from "./config.js";
import { getSession, loginLocalUser, logoutLocalUser, registerLocalUser } from "./store.js";

function requireAuth(): { username: string; loggedInAt: string } {
  const session = getSession();
  if (!session) {
    throw new Error("Not logged in. Run: auth login <username> <password>");
  }
  return session;
}

function print(data: unknown) {
  if (data === null || data === undefined) {
    console.log("OK");
    return;
  }
  console.log(JSON.stringify(data, null, 2));
}

const program = new Command();
program
  .name("usage-cli")
  .description("CLI client for auth helpers and user CRUD API")
  .showHelpAfterError();

const auth = program.command("auth").description("Local auth helper commands");

auth
  .command("register")
  .description("Register a local CLI user")
  .argument("<username>")
  .argument("<password>")
  .action((username: string, password: string) => {
    registerLocalUser(username, password);
    console.log(`Registered local user: ${username}`);
  });

auth
  .command("login")
  .description("Login and create local session")
  .argument("<username>")
  .argument("<password>")
  .action((username: string, password: string) => {
    loginLocalUser(username, password);
    console.log(`Logged in as ${username}`);
    console.log(`API: ${getApiBaseUrl()}`);
  });

auth
  .command("logout")
  .description("Clear local session")
  .action(() => {
    logoutLocalUser();
    console.log("Logged out");
  });

auth
  .command("whoami")
  .description("Show current local session")
  .action(() => {
    const session = getSession();
    if (!session) {
      console.log("Not logged in");
      return;
    }
    print(session);
  });

const users = program.command("users").description("User CRUD via API");

users
  .command("create")
  .description("Create a user")
  .requiredOption("--first-name <value>")
  .option("--last-name <value>")
  .requiredOption("--age <value>")
  .requiredOption("--email <value>")
  .action(async (options: { firstName: string; lastName?: string; age: string; email: string }) => {
    requireAuth();

    const age = Number(options.age);
    if (!Number.isInteger(age) || age <= 0) {
      throw new Error("--age must be a positive integer");
    }

    const data = await createUser({
      first_name: options.firstName,
      last_name: options.lastName,
      age,
      email: options.email
    });
    print(data);
  });

users
  .command("list")
  .description("List all users")
  .action(async () => {
    requireAuth();
    print(await listUsers());
  });

users
  .command("get")
  .description("Get one user by ID")
  .argument("<id>")
  .action(async (id: string) => {
    requireAuth();
    print(await getUser(Number(id)));
  });

users
  .command("update")
  .description("Update a user by ID")
  .argument("<id>")
  .option("--first-name <value>")
  .option("--last-name <value>")
  .option("--age <value>")
  .option("--email <value>")
  .action(
    async (
      id: string,
      options: { firstName?: string; lastName?: string; age?: string; email?: string }
    ) => {
      requireAuth();

      const payload: { first_name?: string; last_name?: string; age?: number; email?: string } = {};

      if (options.firstName) payload.first_name = options.firstName;
      if (options.lastName) payload.last_name = options.lastName;
      if (options.email) payload.email = options.email;
      if (options.age) {
        const age = Number(options.age);
        if (!Number.isInteger(age) || age <= 0) {
          throw new Error("--age must be a positive integer");
        }
        payload.age = age;
      }

      if (Object.keys(payload).length === 0) {
        throw new Error("Provide at least one field to update");
      }

      print(await updateUser(Number(id), payload));
    }
  );

users
  .command("delete")
  .description("Delete a user by ID")
  .argument("<id>")
  .action(async (id: string) => {
    requireAuth();
    await deleteUser(Number(id));
    console.log(`Deleted user ${id}`);
  });

program.parseAsync(process.argv).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unexpected error";
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
