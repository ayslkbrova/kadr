import type { SearchQuery, SearchResponse } from "@/lib/types";

/**
 * Every search engine implements this. Phase 1 ships the demo matcher;
 * Phase 3 adds an embedding provider (CLIP-compatible model + pgvector,
 * with Gemini for query understanding) behind the same interface, served
 * from a Route Handler so no key ever reaches the browser.
 */
export interface SearchProvider {
  id: string;
  search(query: SearchQuery): Promise<SearchResponse>;
}
