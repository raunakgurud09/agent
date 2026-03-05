import type { SearchResult, VectorStore } from "../memory/vector.js";

export async function retrieveCandidates(
  vectorStore: VectorStore,
  userInput: string,
  topK = 3
): Promise<SearchResult[]> {
  return vectorStore.search(userInput, topK);
}
