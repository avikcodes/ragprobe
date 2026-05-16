from pydantic import BaseModel, Field


class SearchRequest(BaseModel):
    document_id: str
    query: str
    top_k: int = Field(default=5, ge=1, le=50)


class SearchResultItem(BaseModel):
    chunk_id: str
    chunk_text: str
    source_page: int
    chunk_index: int
    similarity_score: float


class SearchAnalytics(BaseModel):
    top_score: float
    average_score: float
    retrieval_latency_ms: float
    total_chunks_searched: int


class SearchResponse(BaseModel):
    results: list[SearchResultItem]
    analytics: SearchAnalytics


class DebugIndexResponse(BaseModel):
    index_size: int
    dimension: int
    index_path: str
    metadata_entries: int
