import type { SearchRequest, SearchResponse, DebugIndexResponse } from "@/types/api";

import { apiClient } from "./api-client";

export async function searchChunks(
  request: SearchRequest,
): Promise<SearchResponse> {
  const { data } = await apiClient.post<SearchResponse>(
    "/retrieval/search",
    request,
  );
  return data;
}

export async function getRetrievalDebug(): Promise<DebugIndexResponse> {
  const { data } = await apiClient.get<DebugIndexResponse>(
    "/retrieval/debug",
  );
  return data;
}
