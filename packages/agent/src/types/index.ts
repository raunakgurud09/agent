import { z } from "zod";

export const intentSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  actionType: z.string(),
  confidence: z.number().min(0).max(1),
  reason: z.string()
});

export const openUrlInputSchema = z.object({
  url: z.string().url()
});

export const runShellInputSchema = z.object({
  command: z.string().min(1)
});

export const actionInputSchema = z.union([openUrlInputSchema, runShellInputSchema]);

export const actionRequestSchema = z.object({
  type: z.enum(["open_url", "run_shell", "respond"]),
  input: z.record(z.string(), z.unknown()).default({}),
  dryRun: z.boolean().default(false)
});

export const executionResultSchema = z.object({
  ok: z.boolean(),
  actionType: z.string(),
  message: z.string(),
  output: z.unknown().optional(),
  blockedBySafety: z.boolean().default(false)
});

export type Intent = z.infer<typeof intentSchema>;
export type ActionRequest = z.infer<typeof actionRequestSchema>;
export type ExecutionResult = z.infer<typeof executionResultSchema>;
