import json
import time
from pathlib import Path

import faiss
import numpy as np

from app.core.config import settings


class VectorServiceError(Exception):
    pass


class VectorService:
    def __init__(self) -> None:
        self._store_dir = Path(settings.vector_store_dir)
        self._store_dir.mkdir(parents=True, exist_ok=True)
        self._index_path = self._store_dir / "index.faiss"
        self._metadata_path = self._store_dir / "metadata.json"
        self._index: faiss.IndexFlatIP | None = None
        self._metadata: list[dict] = []
        self._dimension = settings.embedding_dim
        self._load_or_create()

    def _load_or_create(self) -> None:
        if self._index_path.exists() and self._metadata_path.exists():
            self._index = faiss.read_index(str(self._index_path))
            with open(self._metadata_path) as f:
                self._metadata = json.load(f)
        else:
            self._index = faiss.IndexFlatIP(self._dimension)
            self._metadata = []
            self._save()

    def _save(self) -> None:
        if self._index is None:
            raise VectorServiceError("No index to save.")
        faiss.write_index(self._index, str(self._index_path))
        with open(self._metadata_path, "w") as f:
            json.dump(self._metadata, f)

    def add_vectors(
        self,
        embeddings: list[list[float]],
        chunk_ids: list[str],
        document_ids: list[str],
    ) -> None:
        if self._index is None:
            raise VectorServiceError("Index not initialized.")
        vectors = np.array(embeddings, dtype=np.float32)
        start_idx = self._index.ntotal
        self._index.add(vectors)
        for i, (chunk_id, doc_id) in enumerate(zip(chunk_ids, document_ids, strict=False)):
            self._metadata.append(
                {
                    "position": start_idx + i,
                    "chunk_id": chunk_id,
                    "document_id": doc_id,
                }
            )
        self._save()

    def search(
        self,
        query_embedding: list[float],
        top_k: int = 5,
        document_id: str | None = None,
    ) -> list[dict]:
        if self._index is None:
            raise VectorServiceError("Index not initialized.")
        if self._index.ntotal == 0:
            return []

        query_vec = np.array([query_embedding], dtype=np.float32)

        if document_id:
            max_k = min(top_k * 3, self._index.ntotal)
            scores, indices = self._index.search(query_vec, max_k)
            results = []
            for score, idx in zip(scores[0], indices[0], strict=False):
                if idx < 0:
                    continue
                meta = self._metadata[idx]
                if meta["document_id"] == document_id:
                    results.append({"score": float(score), "position": int(idx), **meta})
                    if len(results) == top_k:
                        break
            return results
        else:
            k = min(top_k, self._index.ntotal)
            scores, indices = self._index.search(query_vec, k)
            results = []
            for score, idx in zip(scores[0], indices[0], strict=False):
                if idx < 0:
                    continue
                meta = self._metadata[idx]
                results.append({"score": float(score), "position": int(idx), **meta})
            return results

    def get_index_size(self) -> int:
        if self._index is None:
            return 0
        return self._index.ntotal

    def get_stats(self) -> dict:
        return {
            "index_size": self.get_index_size(),
            "dimension": self._dimension,
            "index_path": str(self._index_path),
            "metadata_entries": len(self._metadata),
        }


vector_service = VectorService()
