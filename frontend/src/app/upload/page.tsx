"use client";

import { useEffect, useState } from "react";
import { CheckCircle, CircleX, Loader2 } from "lucide-react";

import { DocumentCard } from "@/components/upload/document-card";
import { UploadZone } from "@/components/upload/upload-zone";
import { AppShell } from "@/components/layout/app-shell";
import { SectionHeader } from "@/components/layout/section-header";
import { useDocumentUpload } from "@/hooks/use-document-upload";
import { listDocuments } from "@/services/documents";
import type { DocumentResponse } from "@/types/api";
import { cn } from "@/lib/utils";

export default function UploadPage() {
  const { state, progress, uploadedDocument, error, upload, reset } =
    useDocumentUpload();
  const [documents, setDocuments] = useState<DocumentResponse[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);

  const fetchDocuments = async () => {
    setIsLoadingDocs(true);
    try {
      const res = await listDocuments();
      setDocuments(res.documents);
    } catch {
      // silent fail
    } finally {
      setIsLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    reset();
    await upload(file);
    await fetchDocuments();
  };

  return (
    <AppShell>
      <SectionHeader
        eyebrow="Upload"
        title="Document Ingestion"
        description="Upload PDF or TXT files for chunking and indexing. Each file is parsed, split into chunks, and stored in the document database."
      />

      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          <UploadZone
            onFilesSelected={handleFilesSelected}
            disabled={state === "uploading"}
          />

          {state === "uploading" && (
            <div className="rounded-[24px] border border-border bg-card p-6 panel-shadow">
              <div className="flex items-center gap-4">
                <Loader2 className="size-5 animate-spin text-primary" />
                <div className="flex-1 space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    Processing document...
                  </p>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${Math.max(progress, 5)}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">{progress}%</p>
                </div>
              </div>
            </div>
          )}

          {state === "success" && uploadedDocument && (
            <div className="rounded-[24px] border border-emerald-200 bg-emerald-50/60 p-6 panel-shadow">
              <div className="flex items-start gap-4">
                <CheckCircle className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-emerald-800">
                    Upload successful
                  </p>
                  <p className="mt-1 text-sm text-emerald-700">
                    {uploadedDocument.filename} &mdash;{" "}
                    {uploadedDocument.total_chunks} chunk
                    {uploadedDocument.total_chunks !== 1 ? "s" : ""} generated
                    across {uploadedDocument.total_pages} page
                    {uploadedDocument.total_pages !== 1 ? "s" : ""}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={reset}
                  className="shrink-0 rounded-full p-1 text-emerald-600 transition hover:bg-emerald-100"
                >
                  <CircleX className="size-4" />
                </button>
              </div>
            </div>
          )}

          {state === "error" && (
            <div className="rounded-[24px] border border-red-200 bg-red-50/60 p-6 panel-shadow">
              <div className="flex items-start gap-4">
                <CircleX className="mt-0.5 size-5 shrink-0 text-red-600" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-red-800">
                    Upload failed
                  </p>
                  <p className="mt-1 text-sm text-red-700">{error}</p>
                </div>
                <button
                  type="button"
                  onClick={reset}
                  className="shrink-0 rounded-full p-1 text-red-600 transition hover:bg-red-100"
                >
                  <CircleX className="size-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-[28px] border border-border bg-card p-6 panel-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
              Upload History
            </p>
            <span
              className={cn(
                "inline-flex items-center justify-center rounded-full bg-muted px-2.5 py-0.5 text-[11px] text-muted-foreground",
              )}
            >
              {documents.length}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {isLoadingDocs ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              </div>
            ) : documents.length === 0 ? (
              <div className="rounded-[20px] border border-dashed border-border bg-[rgba(255,255,255,0.45)] px-4 py-10 text-center">
                <p className="text-sm text-muted-foreground">
                  No documents uploaded yet.
                </p>
                <p className="mt-1 text-xs text-muted-foreground/70">
                  Drop a file in the upload area to get started.
                </p>
              </div>
            ) : (
              documents.map((doc) => (
                <DocumentCard key={doc._id} document={doc} />
              ))
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
