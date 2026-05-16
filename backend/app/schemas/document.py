from datetime import datetime

from pydantic import BaseModel, Field


class DocumentResponse(BaseModel):
    id: str = Field(alias="_id")
    filename: str
    upload_date: datetime
    total_chunks: int
    total_pages: int


class DocumentListResponse(BaseModel):
    documents: list[DocumentResponse]
    total: int


class ChunkResponse(BaseModel):
    id: str = Field(alias="_id")
    document_id: str
    chunk_index: int
    source_page: int
    chunk_text: str
    character_count: int


class ChunkListResponse(BaseModel):
    chunks: list[ChunkResponse]
    total: int


class UploadResponse(BaseModel):
    message: str
    document: DocumentResponse
