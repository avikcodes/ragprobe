"use client";

import { useCallback, useState } from "react";

import { uploadDocument } from "@/services/documents";
import type { DocumentResponse, UploadResponse } from "@/types/api";

type UploadState = "idle" | "uploading" | "success" | "error";

export function useDocumentUpload() {
  const [state, setState] = useState<UploadState>("idle");
  const [progress, setProgress] = useState(0);
  const [uploadedDocument, setUploadedDocument] =
    useState<DocumentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (file: File) => {
    setState("uploading");
    setProgress(0);
    setError(null);
    setUploadedDocument(null);

    try {
      const response: UploadResponse = await uploadDocument(
        file,
        (p) => setProgress(p),
      );
      setUploadedDocument(response.document);
      setState("success");
      setProgress(100);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Upload failed. Please try again.";
      setError(message);
      setState("error");
    }
  }, []);

  const reset = useCallback(() => {
    setState("idle");
    setProgress(0);
    setError(null);
    setUploadedDocument(null);
  }, []);

  return { state, progress, uploadedDocument, error, upload, reset };
}
