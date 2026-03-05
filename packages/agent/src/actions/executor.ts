import { actionRequestSchema, executionResultSchema, type ActionRequest, type ExecutionResult } from "../types/index.js";
import { evaluateSafety } from "../safety/policy.js";
import { actionRegistry } from "./registry.js";

export async function executeAction(request: ActionRequest): Promise<ExecutionResult> {
  const parsed = actionRequestSchema.parse(request);
  const decision = evaluateSafety(parsed);

  if (!decision.allowed) {
    return executionResultSchema.parse({
      ok: false,
      actionType: parsed.type,
      message: decision.requiresConfirmation
        ? `Blocked pending user confirmation: ${decision.reason}`
        : `Blocked by safety policy: ${decision.reason}`,
      output: {
        risk: decision.risk,
        requiresConfirmation: decision.requiresConfirmation
      },
      blockedBySafety: true
    });
  }

  const handler = actionRegistry[parsed.type];
  const result = await handler(parsed.input, parsed.dryRun);
  return executionResultSchema.parse(result);
}
