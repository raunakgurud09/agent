import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "..");
const dataDir = path.join(rootDir, ".data");

export const paths = {
  dataDir,
  usersFile: path.join(dataDir, "users.json"),
  sessionFile: path.join(dataDir, "session.json"),
};

export function ensureDataDir(): void {
  fs.mkdirSync(paths.dataDir, { recursive: true });
}

export function getApiBaseUrl(): string {
  return process.env.API_BASE_URL ?? "http://localhost:3000";
}
