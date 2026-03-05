import { intentExamples, type IntentExample } from "./examples.js";
import type { EmbeddingClient } from "../intents/embed.js";

export type IntentVectorRecord = {
  id: string;
  intentId: string;
  text: string;
  vector: number[];
  name: string;
  description: string;
  actionType: IntentExample["actionType"];
};

export type SearchResult = {
  record: IntentVectorRecord;
  score: number;
};

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i += 1) {
    const va = a[i] ?? 0;
    const vb = b[i] ?? 0;
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }

  if (!normA || !normB) {
    return 0;
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export class VectorStore {
  private records: IntentVectorRecord[] = [];
  private lanceTable: any | null = null;
  private initialized = false;

  constructor(private readonly embeddingClient: EmbeddingClient) {}

  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }

    await this.loadSeedRecords();
    await this.tryInitLanceDb();
    this.initialized = true;
  }

  private async loadSeedRecords(): Promise<void> {
    const seeded: IntentVectorRecord[] = [];

    for (const intent of intentExamples) {
      for (let i = 0; i < intent.utterances.length; i += 1) {
        const text = intent.utterances[i] ?? "";
        const vector = await this.embeddingClient.embed(text);
        seeded.push({
          id: `${intent.id}:${i}`,
          intentId: intent.id,
          text,
          vector,
          name: intent.name,
          description: intent.description,
          actionType: intent.actionType
        });
      }
    }

    this.records = seeded;
  }

  private async tryInitLanceDb(): Promise<void> {
    const uri = process.env.AGENT_VECTOR_DB_URI;
    if (!uri) {
      return;
    }

    try {
      const module = await import("@lancedb/lancedb");
      const db = await module.connect(uri);
      const tableName = process.env.AGENT_VECTOR_TABLE ?? "intent_vectors";

      try {
        this.lanceTable = await db.openTable(tableName);
      } catch {
        this.lanceTable = await db.createTable(tableName, this.records, { mode: "overwrite" });
      }

      const existing = await this.lanceTable.countRows();
      if (existing === 0) {
        await this.lanceTable.add(this.records);
      }
    } catch {
      this.lanceTable = null;
    }
  }

  async search(text: string, topK = 3): Promise<SearchResult[]> {
    const queryVector = await this.embeddingClient.embed(text);

    if (this.lanceTable) {
      try {
        const rows = (await this.lanceTable
          .search(queryVector)
          .limit(topK)
          .toArray()) as Array<IntentVectorRecord & { _distance?: number }>;

        if (rows.length > 0) {
          return rows.map((row) => ({
            record: {
              id: row.id,
              intentId: row.intentId,
              text: row.text,
              vector: row.vector,
              name: row.name,
              description: row.description,
              actionType: row.actionType
            },
            score: row._distance != null ? 1 / (1 + row._distance) : 0.5
          }));
        }
      } catch {
        // Falls back to in-memory search below.
      }
    }

    return this.records
      .map((record) => ({
        record,
        score: cosineSimilarity(record.vector, queryVector)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
}
