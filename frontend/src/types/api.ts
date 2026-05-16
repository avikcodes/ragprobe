export type HealthResponse = {
  status: "healthy" | string;
};

export type DocumentResponse = {
  _id: string;
  filename: string;
  upload_date: string;
  total_chunks: number;
  total_pages: number;
};

export type DocumentListResponse = {
  documents: DocumentResponse[];
  total: number;
};

export type ChunkResponse = {
  _id: string;
  document_id: string;
  chunk_index: number;
  source_page: number;
  chunk_text: string;
  character_count: number;
};

export type ChunkListResponse = {
  chunks: ChunkResponse[];
  total: number;
};

export type UploadResponse = {
  message: string;
  document: DocumentResponse;
};

export type SearchRequest = {
  document_id: string;
  query: string;
  top_k?: number;
};

export type SearchResultItem = {
  chunk_id: string;
  chunk_text: string;
  source_page: number;
  chunk_index: number;
  similarity_score: number;
};

export type SearchAnalytics = {
  top_score: number;
  average_score: number;
  retrieval_latency_ms: number;
  total_chunks_searched: number;
};

export type SearchResponse = {
  results: SearchResultItem[];
  analytics: SearchAnalytics;
};

export type DebugIndexResponse = {
  index_size: number;
  dimension: number;
  index_path: string;
  metadata_entries: number;
};
