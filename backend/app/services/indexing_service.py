import logging

from bson import ObjectId

from app.db.mongodb import mongodb
from app.services.embedding_service import embedding_service
from app.services.vector_service import vector_service

logger = logging.getLogger(__name__)


class IndexingService:
    async def index_document(self, document_id: str) -> int:
        db = mongodb.get_database()
        chunks_cursor = db.chunks.find({"document_id": document_id}).sort("chunk_index", 1)
        chunks = await chunks_cursor.to_list(length=None)
        if not chunks:
            logger.warning("No chunks found for document %s", document_id)
            return 0

        texts = [chunk["chunk_text"] for chunk in chunks]
        chunk_ids = [str(chunk["_id"]) for chunk in chunks]

        embeddings = embedding_service.generate_embeddings(texts)
        doc_ids = [document_id] * len(chunks)

        vector_service.add_vectors(embeddings, chunk_ids, doc_ids)

        for chunk in chunks:
            chunk_idx = chunks.index(chunk)
            await db.chunks.update_one(
                {"_id": chunk["_id"]},
                {"$set": {"has_embedding": True}},
            )

        logger.info(
            "Indexed %d chunks for document %s",
            len(chunks),
            document_id,
        )
        return len(chunks)

    async def index_all_unprocessed(self) -> int:
        db = mongodb.get_database()
        unprocessed = await db.chunks.find(
            {"$or": [{"has_embedding": {"$exists": False}}, {"has_embedding": False}]}
        ).to_list(length=None)

        if not unprocessed:
            logger.info("No unprocessed chunks found.")
            return 0

        doc_chunks: dict[str, list[dict]] = {}
        for chunk in unprocessed:
            doc_id = chunk["document_id"]
            doc_chunks.setdefault(doc_id, []).append(chunk)

        for doc_id, chunks in doc_chunks.items():
            texts = [chunk["chunk_text"] for chunk in chunks]
            chunk_ids = [str(chunk["_id"]) for chunk in chunks]

            embeddings = embedding_service.generate_embeddings(texts)
            doc_ids = [doc_id] * len(chunks)

            vector_service.add_vectors(embeddings, chunk_ids, doc_ids)

            for chunk in chunks:
                await db.chunks.update_one(
                    {"_id": chunk["_id"]},
                    {"$set": {"has_embedding": True}},
                )

            logger.info("Indexed %d chunks for document %s", len(chunks), doc_id)

        return len(unprocessed)


indexing_service = IndexingService()
