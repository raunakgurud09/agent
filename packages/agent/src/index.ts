import pino from "pino";
import { createEmbeddingClient } from "./intents/embed.js";
import { retrieveCandidates } from "./intents/retrieve.js";
import { VectorStore } from "./memory/vector.js";
import { createAgentTools } from "./orchestration/tools.js";
import { runLangChainOrchestrator } from "./orchestration/langchain.js";

const logger = pino({
  level: process.env.LOG_LEVEL ?? "info"
});

function parseCli(argv: string[]): { input: string; dryRun: boolean } {
  const dryRun = argv.includes("--dry-run");
  const filtered = argv.filter((token) => token !== "--dry-run");

  return {
    input: filtered.join(" ").trim(),
    dryRun
  };
}

async function main(): Promise<void> {
  const { input, dryRun } = parseCli(process.argv.slice(2));

  if (!input) {
    logger.error("Usage: pnpm --filter agent dev -- \"<request>\" [--dry-run]");
    process.exitCode = 1;
    return;
  }

  const embeddingClient = createEmbeddingClient();
  const vectorStore = new VectorStore(embeddingClient);
  await vectorStore.init();

  const candidates = await retrieveCandidates(vectorStore, input, 3);
  const tools = createAgentTools(dryRun);
  const orchestration = await runLangChainOrchestrator({
    input,
    dryRun,
    candidates,
    tools
  });

  logger.info(
    {
      input,
      dryRun,
      selectedTool: orchestration.selectedTool,
      rationale: orchestration.rationale,
      candidates: candidates.map((candidate) => ({
        intentId: candidate.record.intentId,
        name: candidate.record.name,
        score: Number(candidate.score.toFixed(4))
      })),
      result: orchestration.result
    },
    "Agent run completed"
  );

  if (!orchestration.result.ok) {
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  logger.error({ error }, "Agent run failed");
  process.exitCode = 1;
});
