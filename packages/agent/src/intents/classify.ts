import type OpenAI from "openai";
import { actionRequestSchema, intentSchema, type ActionRequest, type Intent } from "../types/index.js";
import type { SearchResult } from "../memory/vector.js";

export type ClassificationResult = {
  intent: Intent;
  action: ActionRequest;
  candidates: SearchResult[];
};

function firstUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match?.[0] ?? null;
}

function shellCommand(text: string): string | null {
  const runMatch = text.match(/^(?:please\s+)?(?:run|execute)\s+(.+)$/i);
  if (runMatch?.[1]) {
    return runMatch[1].trim();
  }

  const explicit = text.match(/^cmd:\s*(.+)$/i);
  if (explicit?.[1]) {
    return explicit[1].trim();
  }

  return null;
}

function deriveActionFromText(text: string, fallbackActionType: ActionRequest["type"]): ActionRequest {
  const url = firstUrl(text);
  if (url) {
    return actionRequestSchema.parse({
      type: "open_url",
      input: { url }
    });
  }

  const command = shellCommand(text);
  if (command) {
    return actionRequestSchema.parse({
      type: "run_shell",
      input: { command }
    });
  }

  if (fallbackActionType === "open_url") {
    return actionRequestSchema.parse({
      type: "respond",
      input: {
        message: "I inferred an open-url intent, but no valid URL was found in your input."
      }
    });
  }

  if (fallbackActionType === "run_shell") {
    return actionRequestSchema.parse({
      type: "respond",
      input: {
        message: "I inferred a run-command intent, but no explicit command was provided. Use: run <command>."
      }
    });
  }

  return actionRequestSchema.parse({
    type: "respond",
    input: {
      message: "No machine action inferred."
    }
  });
}

async function refineWithLlm(text: string, candidates: SearchResult[]): Promise<ClassificationResult | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const openaiModule = await import("openai");
  const client: OpenAI = new openaiModule.default({ apiKey });

  const compactCandidates = candidates.map((candidate, index) => ({
    index,
    intentId: candidate.record.intentId,
    name: candidate.record.name,
    actionType: candidate.record.actionType,
    score: Number(candidate.score.toFixed(4))
  }));

  const completion = await client.responses.create({
    model: process.env.OPENAI_INTENT_MODEL ?? "gpt-4.1-mini",
    input: [
      {
        role: "system",
        content:
          "Classify the user request to one of the candidates and produce a strict JSON object with keys index, confidence, actionType, input, reason."
      },
      {
        role: "user",
        content: JSON.stringify({ userInput: text, candidates: compactCandidates })
      }
    ]
  });

  const raw = completion.output_text;
  if (!raw) {
    return null;
  }

  const parsed = JSON.parse(raw) as {
    index: number;
    confidence: number;
    actionType: ActionRequest["type"];
    input: Record<string, unknown>;
    reason: string;
  };

  const chosen = candidates[parsed.index] ?? candidates[0];
  if (!chosen) {
    return null;
  }

  const action = actionRequestSchema.parse({
    type: parsed.actionType,
    input: parsed.input
  });

  const intent = intentSchema.parse({
    id: chosen.record.intentId,
    name: chosen.record.name,
    description: chosen.record.description,
    actionType: chosen.record.actionType,
    confidence: Math.max(0, Math.min(1, parsed.confidence ?? chosen.score)),
    reason: parsed.reason ?? "LLM classification"
  });

  return {
    intent,
    action,
    candidates
  };
}

export async function classifyIntent(text: string, candidates: SearchResult[]): Promise<ClassificationResult> {
  const top = candidates[0];

  if (!top) {
    const action = deriveActionFromText(text, "respond");
    return {
      intent: intentSchema.parse({
        id: "none",
        name: "No intent",
        description: "No known intent matched",
        actionType: "respond",
        confidence: 0,
        reason: "No candidates returned from vector retrieval"
      }),
      action,
      candidates
    };
  }

  const llmResult = await refineWithLlm(text, candidates).catch(() => null);
  if (llmResult) {
    return llmResult;
  }

  const action = deriveActionFromText(text, top.record.actionType);

  return {
    intent: intentSchema.parse({
      id: top.record.intentId,
      name: top.record.name,
      description: top.record.description,
      actionType: top.record.actionType,
      confidence: Math.max(0, Math.min(1, top.score)),
      reason: "Vector nearest neighbor"
    }),
    action,
    candidates
  };
}
