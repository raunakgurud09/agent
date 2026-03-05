import { runShellInputSchema, type ExecutionResult } from "../../types/index.js";
import { runShellCommand } from "../../safety/sandbox.js";

export async function handleRunShell(input: Record<string, unknown>, dryRun: boolean): Promise<ExecutionResult> {
  const parsed = runShellInputSchema.parse(input);

  if (dryRun) {
    return {
      ok: true,
      actionType: "run_shell",
      message: `Dry run: would execute '${parsed.command}'`,
      output: {
        command: parsed.command,
        dryRun: true
      },
      blockedBySafety: false
    };
  }

  const result = await runShellCommand(parsed.command);
  return {
    ok: true,
    actionType: "run_shell",
    message: `Executed '${parsed.command}'`,
    output: {
      command: parsed.command,
      ...result
    },
    blockedBySafety: false
  };
}
