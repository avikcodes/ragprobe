"use client";

import { useEffect, useState } from "react";
import {
  FileSearch,
  Loader2,
  Search,
  BookOpen,
  Gauge,
  Timer,
  Layers,
} from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { SectionHeader } from "@/components/layout/section-header";
import { listDocuments } from "@/services/documents";
import { searchChunks } from "@/services/retrieval";
import type { DocumentResponse, SearchResponse } from "@/types/api";
import { cn } from "@/lib/utils";

export default function ResultsPage() {
  const [documents, setDocuments] = useState<DocumentResponse[]>([]);
  const [selectedDocId, setSelectedDocId] = useState("");
  const [query, setQuery] = useState("");
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResponse, setSearchResponse] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await listDocuments();
        setDocuments(res.documents);
      } catch {
        // silent
      } finally {
        setIsLoadingDocs(false);
      }
    })();
  }, []);

  const handleSearch = async () => {
    if (!selectedDocId || !query.trim()) return;
    setIsSearching(true);
    setError(null);
    setSearchResponse(null);
    try {
      const res = await searchChunks({
        document_id: selectedDocId,
        query: query.trim(),
        top_k: 5,
      });
      setSearchResponse(res);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Search failed. Please try again.";
      setError(msg);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <AppShell>
      <SectionHeader
        eyebrow="Retrieval"
        title="Semantic Search Playground"
        description="Select a document, ask a question, and inspect the retrieved chunks with similarity scores and source pages."
      />

      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          <div className="rounded-[28px] border border-border bg-card p-6 panel-shadow">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="flex-1 space-y-1.5">
                <label className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  Document
                </label>
                <select
                  value={selectedDocId}
                  onChange={(e) => setSelectedDocId(e.target.value)}
                  disabled={isLoadingDocs || isSearching}
                  className={cn(
                    "w-full rounded-2xl border border-border bg-[rgba(255,255,255,0.55)] px-4 py-2.5 text-sm text-foreground outline-none transition",
                    "focus:border-primary/40 focus:ring-2 focus:ring-ring",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  <option value="">
                    {isLoadingDocs ? "Loading documents..." : "Select a document"}
                  </option>
                  {documents.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.filename} ({doc.total_chunks} chunks)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-[2] space-y-1.5">
                <label className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  Query
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="What is this document about?"
                    disabled={isSearching}
                    className={cn(
                      "flex-1 rounded-2xl border border-border bg-[rgba(255,255,255,0.55)] px-4 py-2.5 text-sm text-foreground outline-none transition",
                      "focus:border-primary/40 focus:ring-2 focus:ring-ring",
                      "disabled:cursor-not-allowed disabled:opacity-50",
                      "placeholder:text-muted-foreground/50",
                    )}
                  />
                  <button
                    type="button"
                    onClick={handleSearch}
                    disabled={!selectedDocId || !query.trim() || isSearching}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border border-primary bg-primary px-5 py-2.5 text-sm text-primary-foreground transition",
                      "hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      "disabled:cursor-not-allowed disabled:opacity-50",
                    )}
                  >
                    {isSearching ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Search className="size-4" />
                    )}
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>

          {isSearching && (
            <div className="flex items-center justify-center rounded-[28px] border border-border bg-card p-16 panel-shadow">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="size-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Searching chunks...
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-[24px] border border-red-200 bg-red-50/60 p-6 panel-shadow">
              <p className="text-sm font-medium text-red-800">Search failed</p>
              <p className="mt-1 text-sm text-red-700">{error}</p>
            </div>
          )}

          {searchResponse && !isSearching && (
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                Retrieved Chunks ({searchResponse.results.length})
              </p>
              {searchResponse.results.map((item, idx) => (
                <div
                  key={item.chunk_id}
                  className="rounded-[24px] border border-border bg-card p-5 panel-shadow transition hover:border-primary/20"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-border bg-[rgba(255,255,255,0.45)] text-xs font-medium text-muted-foreground">
                      {idx + 1}
                    </div>
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-[rgba(255,255,255,0.45)] px-3 py-1 text-[11px] text-muted-foreground">
                          <BookOpen className="size-3" />
                          Page {item.source_page}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-primary/5 px-3 py-1 text-[11px] font-medium text-primary">
                          <Gauge className="size-3" />
                          {item.similarity_score.toFixed(4)}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{
                            width: `${Math.min(item.similarity_score * 100, 100)}%`,
                          }}
                        />
                      </div>
                      <p className="text-sm leading-7 text-foreground">
                        {item.chunk_text}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isSearching && !searchResponse && !error && (
            <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-border bg-[rgba(255,255,255,0.35)] p-16">
              <FileSearch className="size-10 text-muted-foreground/40" />
              <p className="mt-4 text-sm text-muted-foreground">
                Select a document and enter a query to search
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-[28px] border border-border bg-card p-6 panel-shadow">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
              Retrieval Analytics
            </p>

            {searchResponse ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-[20px] border border-border bg-[rgba(255,255,255,0.45)] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                      <Gauge className="size-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        Top Score
                      </p>
                      <p className="mt-0.5 font-heading text-2xl font-semibold text-foreground">
                        {searchResponse.analytics.top_score.toFixed(4)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[20px] border border-border bg-[rgba(255,255,255,0.45)] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-accent/10">
                      <Layers className="size-4 text-accent" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        Average Score
                      </p>
                      <p className="mt-0.5 font-heading text-2xl font-semibold text-foreground">
                        {searchResponse.analytics.average_score.toFixed(4)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[20px] border border-border bg-[rgba(255,255,255,0.45)] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50">
                      <Timer className="size-4 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        Latency
                      </p>
                      <p className="mt-0.5 font-heading text-2xl font-semibold text-foreground">
                        {searchResponse.analytics.retrieval_latency_ms.toFixed(1)}{" "}
                        <span className="text-sm font-normal text-muted-foreground">
                          ms
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-[20px] border border-border bg-[rgba(255,255,255,0.45)] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-stone-50">
                      <Layers className="size-4 text-stone-600" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        Index Size
                      </p>
                      <p className="mt-0.5 font-heading text-2xl font-semibold text-foreground">
                        {searchResponse.analytics.total_chunks_searched.toLocaleString()}{" "}
                        <span className="text-sm font-normal text-muted-foreground">
                          chunks
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 flex items-center justify-center rounded-[20px] border border-dashed border-border bg-[rgba(255,255,255,0.35)] py-10">
                <p className="text-xs text-muted-foreground">
                  Run a search to see analytics
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
