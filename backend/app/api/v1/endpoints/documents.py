from fastapi import APIRouter, File, HTTPException, UploadFile

from app.schemas.document import (
    ChunkListResponse,
    ChunkResponse,
    DocumentListResponse,
    DocumentResponse,
    UploadResponse,
)
from app.services.document_service import DocumentServiceError, document_service

router = APIRouter(tags=["documents"])


@router.post("/upload", response_model=UploadResponse)
async def upload_document(file: UploadFile = File(...)):
    try:
        document = await document_service.process_upload(file)
    except DocumentServiceError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return UploadResponse(message="Document uploaded and processed successfully.", document=DocumentResponse(**document))


@router.get("", response_model=DocumentListResponse)
async def list_documents():
    documents = await document_service.get_documents()
    return DocumentListResponse(
        documents=[DocumentResponse(**doc) for doc in documents],
        total=len(documents),
    )


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(document_id: str):
    doc = await document_service.get_document(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    return DocumentResponse(**doc)


@router.get("/{document_id}/chunks", response_model=ChunkListResponse)
async def get_document_chunks(document_id: str):
    doc = await document_service.get_document(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    chunks = await document_service.get_chunks(document_id)
    return ChunkListResponse(
        chunks=[ChunkResponse(**chunk) for chunk in chunks],
        total=len(chunks),
    )
