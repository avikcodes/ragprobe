import time

from bson import ObjectId
from fastapi import APIRouter, HTTPException

from app.db.mongodb import mongodb
from app.schemas.retrieval import (
    DebugIndexResponse,
    SearchAnalytics,
    SearchRequest,
    SearchResponse,
    SearchResultItem,
)
from app.services.embedding_service import embedding_service
from app.services.vector_service import vector_service

router = APIRouter(tags=["retrieval"])


@router.post("/search", response_model=SearchResponse)
async def search(request: SearchRequest):
    doc_id = request.document_id

    db = mongodb.get_database()

    try:
        doc = await db.documents.find_one({"_id": ObjectId(doc_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid document ID format.")

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    start = time.perf_counter()

    query_embedding = embedding_service.generate_embedding(request.query)

    search_results = vector_service.search(
        query_embedding=query_embedding,
        top_k=request.top_k,
        document_id=doc_id,
    )

    result_items = []
    for sr in search_results:
        chunk_id = sr["chunk_id"]
        try:
            chunk = await db.chunks.find_one({"_id": ObjectId(chunk_id)})
        except Exception:
            continue
        if chunk is None:
            continue
        result_items.append(
            SearchResultItem(
                chunk_id=chunk_id,
                chunk_text=chunk.get("chunk_text", ""),
                source_page=chunk.get("source_page", 1),
                chunk_index=chunk.get("chunk_index", 0),
                similarity_score=sr["score"],
            )
        )

    elapsed_ms = (time.perf_counter() - start) * 1000

    scores = [r.similarity_score for r in result_items]
    analytics = SearchAnalytics(
        top_score=max(scores) if scores else 0.0,
        average_score=sum(scores) / len(scores) if scores else 0.0,
        retrieval_latency_ms=round(elapsed_ms, 2),
        total_chunks_searched=vector_service.get_index_size(),
    )

    return SearchResponse(results=result_items, analytics=analytics)


@router.get("/debug", response_model=DebugIndexResponse)
async def retrieval_debug():
    stats = vector_service.get_stats()
    return DebugIndexResponse(
        index_size=stats["index_size"],
        dimension=stats["dimension"],
        index_path=stats["index_path"],
        metadata_entries=stats["metadata_entries"],
    )
