import type {
  ChunkListResponse,
  DocumentListResponse,
  UploadResponse,
} from "@/types/api";

import { apiClient } from "./api-client";

export async function uploadDocument(
  file: File,
  onProgress?: (progress: number) => void,
): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await apiClient.post<UploadResponse>(
    "/documents/upload",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (event) => {
        if (event.total && onProgress) {
          onProgress(Math.round((event.loaded * 100) / event.total));
        }
      },
    },
  );
  return data;
}

export async function listDocuments(): Promise<DocumentListResponse> {
  const { data } = await apiClient.get<DocumentListResponse>("/documents");
  return data;
}

export async function getDocument(
  documentId: string,
): Promise<DocumentListResponse> {
  const { data } = await apiClient.get<DocumentListResponse>(
    `/documents/${documentId}`,
  );
  return data;
}

export async function getDocumentChunks(
  documentId: string,
): Promise<ChunkListResponse> {
  const { data } = await apiClient.get<ChunkListResponse>(
    `/documents/${documentId}/chunks`,
  );
  return data;
}
