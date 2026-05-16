import os
import uuid
from datetime import datetime, timezone
from pathlib import Path

import aiofiles
import fitz
from bson import ObjectId
from fastapi import UploadFile
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.core.config import settings
from app.db.mongodb import mongodb
from app.services.indexing_service import indexing_service

ALLOWED_EXTENSIONS = {".pdf", ".txt"}


class DocumentServiceError(Exception):
    pass


class DocumentService:
    def __init__(self) -> None:
        self._upload_dir = Path(settings.upload_dir)
        self._upload_dir.mkdir(parents=True, exist_ok=True)

    async def process_upload(self, file: UploadFile) -> dict:
        ext = Path(file.filename).suffix.lower()
        if ext not in ALLOWED_EXTENSIONS:
            msg = f"Unsupported file extension: {ext}. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
            raise DocumentServiceError(msg)

        content = await file.read()
        if not content:
            raise DocumentServiceError("Uploaded file is empty.")

        file_size = len(content)
        if file_size > settings.max_upload_size:
            raise DocumentServiceError(
                f"File exceeds maximum size of {settings.max_upload_size // (1024 * 1024)}MB."
            )

        file_id = str(uuid.uuid4())
        safe_filename = f"{file_id}_{file.filename}"
        filepath = self._upload_dir / safe_filename

        async with aiofiles.open(filepath, "wb") as f:
            await f.write(content)

        text, total_pages = await self._extract_text(filepath, ext)

        chunks = await self._chunk_text(text, file_id)

        db = mongodb.get_database()

        doc_payload = {
            "filename": file.filename,
            "upload_date": datetime.now(timezone.utc),
            "total_chunks": len(chunks),
            "total_pages": total_pages,
            "storage_path": str(filepath),
            "file_size": file_size,
        }
        doc_result = await db.documents.insert_one(doc_payload)
        document_id = str(doc_result.inserted_id)

        chunk_docs = []
        for chunk in chunks:
            chunk_docs.append(
                {
                    "document_id": document_id,
                    "chunk_index": chunk["chunk_index"],
                    "source_page": chunk["source_page"],
                    "chunk_text": chunk["chunk_text"],
                    "character_count": chunk["character_count"],
                }
            )

        if chunk_docs:
            result = await db.chunks.insert_many(chunk_docs)
            inserted_ids = [str(id_) for id_ in result.inserted_ids]
        else:
            inserted_ids = []

        try:
            await indexing_service.index_document(document_id)
        except Exception:
            pass

        return {
            "_id": document_id,
            "filename": file.filename,
            "upload_date": doc_payload["upload_date"],
            "total_chunks": len(chunks),
            "total_pages": total_pages,
        }

    async def _extract_text(self, filepath: Path, ext: str) -> tuple[str, int]:
        if ext == ".pdf":
            return await self._extract_pdf(filepath)
        return await self._extract_txt(filepath)

    async def _extract_pdf(self, filepath: Path) -> tuple[str, int]:
        doc = fitz.open(str(filepath))
        total_pages = len(doc)
        text_parts = []
        for page_num in range(total_pages):
            page = doc.load_page(page_num)
            text_parts.append(page.get_text())
        doc.close()
        return "\n".join(text_parts), total_pages

    async def _extract_txt(self, filepath: Path) -> tuple[str, int]:
        async with aiofiles.open(filepath, "r", encoding="utf-8", errors="replace") as f:
            text = await f.read()
        return text, 1

    async def _chunk_text(self, text: str, file_id: str) -> list[dict]:
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=700,
            chunk_overlap=120,
            length_function=len,
            separators=["\n\n", "\n", ".", " ", ""],
        )
        split_texts = splitter.split_text(text)

        chunks = []
        for i, chunk_text in enumerate(split_texts):
            chunks.append(
                {
                    "chunk_id": f"{file_id}_chunk_{i:06d}",
                    "document_id": file_id,
                    "chunk_index": i,
                    "source_page": self._estimate_page(i, split_texts),
                    "chunk_text": chunk_text,
                    "character_count": len(chunk_text),
                }
            )
        return chunks

    def _estimate_page(self, chunk_index: int, chunks: list[str]) -> int:
        chars_per_page = 2000
        total_chars_before = sum(len(c) for c in chunks[:chunk_index])
        return (total_chars_before // chars_per_page) + 1

    async def get_documents(self) -> list[dict]:
        db = mongodb.get_database()
        cursor = db.documents.find().sort("upload_date", -1)
        docs = await cursor.to_list(length=None)
        for doc in docs:
            doc["_id"] = str(doc["_id"])
        return docs

    async def get_document(self, document_id: str) -> dict | None:
        db = mongodb.get_database()
        doc = await db.documents.find_one({"_id": ObjectId(document_id)})
        if doc:
            doc["_id"] = str(doc["_id"])
        return doc

    async def get_chunks(self, document_id: str) -> list[dict]:
        db = mongodb.get_database()
        cursor = db.chunks.find({"document_id": document_id}).sort("chunk_index", 1)
        chunks = await cursor.to_list(length=None)
        for chunk in chunks:
            chunk["_id"] = str(chunk["_id"])
        return chunks


document_service = DocumentService()
