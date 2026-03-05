import { ChatOpenAI } from "@langchain/openai";
import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import type { StructuredToolInterface } from "@langchain/core/tools";
import type { SearchResult } from "../memory/vector.js";
import { executeAction } from "../actions/executor.js";
import type { ExecutionResult } from "../types/index.js";
import { classifyIntent } from "../intents/classify.js";

export type LangChainRunResult = {
  selectedTool: string;
  rationale: string;
  result: ExecutionResult;
};

function formatCandidates(candidates: SearchResult[]): string {
  return candidates
    .map(
      (candidate, index) =>
        `${index + 1}. intentId=${candidate.record.intentId}, action=${candidate.record.actionType}, score=${candidate.score.toFixed(4)}, sample="${candidate.record.text}"`
    )
    .join("\n");
}

function parseToolResult(raw: string): ExecutionResult | null {
  try {
    return JSON.parse(raw) as ExecutionResult;
  } catch {
    return null;
  }
}

export async function runLangChainOrchestrator(params: {
  input: string;
  dryRun: boolean;
  candidates: SearchResult[];
  tools: StructuredToolInterface[];
}): Promise<LangChainRunResult> {
  const { input, dryRun, candidates, tools } = params;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    const fallbackClassification = await classifyIntent(input, candidates);
    const fallback = await executeAction({
      ...fallbackClassification.action,
      dryRun
    });

    return {
      selectedTool: fallbackClassification.action.type,
      rationale: "Missing OpenAI API key, used deterministic fallback classifier",
      result: fallback
    };
  }

  const model = new ChatOpenAI({
    apiKey,
    model: process.env.OPENAI_INTENT_MODEL ?? "gpt-4.1-mini",
    temperature: 0
  });

  const modelWithTools = model.bindTools(tools);

  const systemPrompt = [
    "You are a desktop action orchestrator.",
    "Select exactly one tool call.",
    "Use retrieved candidates to choose the safest and most relevant action.",
    "For shell commands, only call run_shell when the user explicitly asks execution.",
    dryRun ? "Dry run mode is enabled; pass dryRun=true when applicable." : "Dry run mode is disabled."
  ].join(" ");

  const candidateSummary = formatCandidates(candidates);
  const response = await modelWithTools.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(
      `User request:\n${input}\n\nTop vector candidates:\n${candidateSummary || "none"}\n\nReturn one tool call only.`
    )
  ]);

  const aiMessage = response as AIMessage;
  const toolCall = aiMessage.tool_calls?.[0];

  if (!toolCall) {
    const fallback = await executeAction({
      type: "respond",
      input: {
        message: typeof aiMessage.content === "string" ? aiMessage.content : "No tool selected by model."
      },
      dryRun: true
    });

    return {
      selectedTool: "respond",
      rationale: "Model did not emit tool call",
      result: fallback
    };
  }

  const tool = tools.find((entry) => entry.name === toolCall.name);
  if (!tool) {
    const fallback = await executeAction({
      type: "respond",
      input: {
        message: `Tool '${toolCall.name}' is not registered.`
      },
      dryRun: true
    });

    return {
      selectedTool: "respond",
      rationale: "Unknown tool emitted",
      result: fallback
    };
  }

  const raw = await tool.invoke((toolCall.args ?? {}) as Record<string, unknown>);
  const parsedResult = parseToolResult(raw);

  if (!parsedResult) {
    const fallback = await executeAction({
      type: "respond",
      input: {
        message: `Tool '${tool.name}' returned an invalid result payload.`
      },
      dryRun: true
    });

    return {
      selectedTool: "respond",
      rationale: "Invalid tool payload",
      result: fallback
    };
  }

  return {
    selectedTool: tool.name,
    rationale: typeof aiMessage.content === "string" ? aiMessage.content : "Tool selected by model",
    result: parsedResult
  };
}
