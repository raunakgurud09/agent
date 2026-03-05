import * as z from "zod";
import { tool } from "langchain";
import {
  isAIMessage,
  isToolMessage,
  type BaseMessage,
} from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { createDeepAgent } from "deepagents";

import { config } from "dotenv";

config({ path: [".env.local", ".env"] });

function connect(): ChatOpenAI {
  return new ChatOpenAI({
    model: process.env.OPENAI_INTENT_MODEL ?? "gpt-4.1-mini",
    temperature: 0,
    maxRetries: 2,
    apiKey: process.env.OPENAI_API_KEY,
  });
}

function printRun(messages: BaseMessage[]): void {
  for (const message of messages) {
    if (isToolMessage(message)) {
      console.log(
        `Tool ${message.name ?? "unknown"} -> ${String(message.content)}`,
      );
      continue;
    }

    if (isAIMessage(message) && message.tool_calls?.length) {
      for (const call of message.tool_calls) {
        console.log(`Calling ${call.name}(${JSON.stringify(call.args)})`);
      }
    }
  }

  const finalAi = [...messages].reverse().find((m) => isAIMessage(m));
  if (finalAi) {
    console.log("Final answer:", String(finalAi.content));
  }
}

async function main(): Promise<void> {
  const tracingEnabled =
    (process.env.LANGSMITH_TRACING ?? "").toLowerCase() === "true";

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required to run demo.ts");
  }

  if (tracingEnabled && !process.env.LANGSMITH_API_KEY) {
    throw new Error("LANGSMITH_TRACING=true but LANGSMITH_API_KEY is missing");
  }

  if (tracingEnabled) {
    console.log(
      `LangSmith tracing enabled (project: ${process.env.LANGSMITH_PROJECT ?? "default"})`,
    );
  }

  const llm = connect();
  const mathSchema = z.object({ a: z.number(), b: z.number() });

  const multiply = tool(({ a, b }) => `${a * b}`, {
    name: "multiply",
    description: "Multiply two numbers",
    schema: mathSchema,
  });

  const add = tool(({ a, b }) => `${a + b}`, {
    name: "add",
    description: "Add two numbers",
    schema: mathSchema,
  });

  const subtract = tool(({ a, b }) => `${a - b}`, {
    name: "subtract",
    description: "Subtract two numbers",
    schema: mathSchema,
  });

  const divide = tool(
    ({ a, b }) => {
      if (b === 0) {
        return "Error: division by zero";
      }
      return `${a / b}`;
    },
    {
      name: "divide",
      description: "Divide two numbers",
      schema: mathSchema,
    },
  );

  const agent = createDeepAgent({
    llm,
    tools: [multiply, add, subtract, divide],
  });

  const question =
    process.argv.slice(2).join(" ").trim() ||
    "What is 2 times 3, then multiply that by the sum of 10 and 20, then divide the final result by 2?";

  const result = await agent.invoke({
    messages: [{ role: "user", content: question }],
  });

  printRun(result.messages);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
