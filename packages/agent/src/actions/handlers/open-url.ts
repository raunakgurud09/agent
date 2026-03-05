import { openUrlInputSchema, type ExecutionResult } from "../../types/index.js";
import { openUrl } from "../../safety/sandbox.js";

export async function handleOpenUrl(input: Record<string, unknown>, dryRun: boolean): Promise<ExecutionResult> {
  const parsed = openUrlInputSchema.parse(input);

  if (!dryRun) {
    await openUrl(parsed.url);
  }

  return {
    ok: true,
    actionType: "open_url",
    message: dryRun ? `Dry run: would open ${parsed.url}` : `Opened ${parsed.url}`,
    output: {
      url: parsed.url,
      dryRun
    },
    blockedBySafety: false
  };
}
