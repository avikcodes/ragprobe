import { FileText, File as FileIcon } from "lucide-react";

import type { DocumentResponse } from "@/types/api";
import { cn } from "@/lib/utils";

type DocumentCardProps = {
  document: DocumentResponse;
};

export function DocumentCard({ document }: DocumentCardProps) {
  const isPdf = document.filename.toLowerCase().endsWith(".pdf");
  const date = new Date(document.upload_date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <article
      className={cn(
        "group rounded-[24px] border border-border bg-card p-5 panel-shadow transition",
        "hover:border-primary/20 hover:bg-[rgba(255,255,255,0.55)]",
      )}
    >
      <div className="flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-[rgba(255,255,255,0.45)]">
          {isPdf ? (
            <FileText className="size-5 text-accent" />
          ) : (
            <FileIcon className="size-5 text-primary" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">
            {document.filename}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{date}</p>

          <div className="mt-3 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-[rgba(255,255,255,0.45)] px-3 py-1 text-[11px] text-muted-foreground">
              <FileText className="size-3" />
              {document.total_chunks} chunk{document.total_chunks !== 1 ? "s" : ""}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-[rgba(255,255,255,0.45)] px-3 py-1 text-[11px] text-muted-foreground">
              <FileIcon className="size-3" />
              {document.total_pages} page{document.total_pages !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
