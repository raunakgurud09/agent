import type { ExecutionResult } from "../../types/index.js";

export async function handleRespond(input: Record<string, unknown>): Promise<ExecutionResult> {
  const message = String(input.message ?? "No action was executed.");
  return {
    ok: true,
    actionType: "respond",
    message,
    output: {
      message
    },
    blockedBySafety: false
  };
}
