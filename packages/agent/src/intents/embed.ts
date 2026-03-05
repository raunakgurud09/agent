import OpenAI from "openai";

const FALLBACK_DIM = 64;

function normalize(vector: number[]): number[] {
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
  if (!norm) {
    return vector;
  }
  return vector.map((value) => value / norm);
}

function fallbackEmbedding(text: string): number[] {
  const vector = new Array<number>(FALLBACK_DIM).fill(0);
  const lower = text.toLowerCase();
  for (let i = 0; i < lower.length; i += 1) {
    const code = lower.charCodeAt(i);
    vector[i % FALLBACK_DIM] += code / 255;
  }
  return normalize(vector);
}

export type EmbeddingClient = {
  embed(text: string): Promise<number[]>;
};

export function createEmbeddingClient(): EmbeddingClient {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return {
      embed: async (text: string) => fallbackEmbedding(text),
    };
  }

  const client = new OpenAI({ apiKey });

  return {
    embed: async (text: string) => {
      const response = await client.embeddings.create({
        model: "text-embedding-3-small",
        input: text,
      });
      const [first] = response.data;
      if (!first) {
        return fallbackEmbedding(text);
      }
      return normalize(first.embedding);
    },
  };
}
