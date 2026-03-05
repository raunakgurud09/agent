import type { ActionRequest, ExecutionResult } from "../types/index.js";
import { handleOpenUrl } from "./handlers/open-url.js";
import { handleRespond } from "./handlers/respond.js";
import { handleRunShell } from "./handlers/run-shell.js";

export type ActionHandler = (
  input: Record<string, unknown>,
  dryRun: boolean
) => Promise<ExecutionResult>;

export const actionRegistry: Record<ActionRequest["type"], ActionHandler> = {
  open_url: handleOpenUrl,
  run_shell: handleRunShell,
  respond: async (input) => handleRespond(input)
};
