import {
  DynamicStructuredTool,
  type StructuredToolInterface,
} from "@langchain/core/tools";
import { z } from "zod";
import { executeAction } from "../actions/executor.js";
import type { ExecutionResult } from "../types/index.js";

function serialize(result: ExecutionResult): string {
  return JSON.stringify(result);
}

export function createAgentTools(
  defaultDryRun: boolean,
): StructuredToolInterface[] {
  const openUrlTool = new DynamicStructuredTool({
    name: "open_url",
    description: "Open an http/https URL in the default browser",
    schema: z.object({
      url: z.string().url(),
      dryRun: z.boolean().optional(),
    }),
    func: async ({ url, dryRun }) => {
      const result = await executeAction({
        type: "open_url",
        input: { url },
        dryRun: dryRun ?? defaultDryRun,
      });
      return serialize(result);
    },
  });

  const runShellTool = new DynamicStructuredTool({
    name: "run_shell",
    description:
      "Run a shell command. Use only when user explicitly asks to run/execute a command.",
    schema: z.object({
      command: z.string().min(1),
      dryRun: z.boolean().optional(),
    }),
    func: async ({ command, dryRun }) => {
      const result = await executeAction({
        type: "run_shell",
        input: { command },
        dryRun: dryRun ?? defaultDryRun,
      });

      return serialize(result);
    },
  });

  const respondTool = new DynamicStructuredTool({
    name: "respond",
    description:
      "Return a plain text response when no machine action is required",
    schema: z.object({
      message: z.string().min(1),
    }),
    func: async ({ message }) => {
      const result = await executeAction({
        type: "respond",
        input: { message },
        dryRun: true,
      });
      return serialize(result);
    },
  });

  return [openUrlTool, runShellTool, respondTool];
}
