import crypto from "node:crypto";
import fs from "node:fs";
import { ensureDataDir, paths } from "./config.js";

interface LocalUser {
  username: string;
  passwordHash: string;
  createdAt: string;
}

interface Session {
  username: string;
  loggedInAt: string;
}

function readJson<T>(filePath: string, fallback: T): T {
  try {
    const value = fs.readFileSync(filePath, "utf8");
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(filePath: string, value: T): void {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function getUsers(): LocalUser[] {
  return readJson<LocalUser[]>(paths.usersFile, []);
}

function saveUsers(users: LocalUser[]): void {
  writeJson(paths.usersFile, users);
}

export function registerLocalUser(username: string, password: string): void {
  const users = getUsers();
  if (users.some((user) => user.username === username)) {
    throw new Error("User already exists");
  }

  users.push({
    username,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  });

  saveUsers(users);
}

export function loginLocalUser(username: string, password: string): void {
  const users = getUsers();
  const hash = hashPassword(password);
  const found = users.find((user) => user.username === username && user.passwordHash === hash);

  if (!found) {
    throw new Error("Invalid username or password");
  }

  writeJson<Session>(paths.sessionFile, {
    username,
    loggedInAt: new Date().toISOString()
  });
}

export function getSession(): Session | null {
  return readJson<Session | null>(paths.sessionFile, null);
}

export function logoutLocalUser(): void {
  try {
    fs.unlinkSync(paths.sessionFile);
  } catch {
    // no session file
  }
}
