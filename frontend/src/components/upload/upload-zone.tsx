"use client";

import { useCallback, useRef, useState } from "react";
import { FileText, Upload, X } from "lucide-react";

import { cn } from "@/lib/utils";

type UploadZoneProps = {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
};

export function UploadZone({ onFilesSelected, disabled }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (disabled) return;
      const files = Array.from(e.dataTransfer.files).filter((f) =>
        [".pdf", ".txt"].some((ext) => f.name.toLowerCase().endsWith(ext)),
      );
      if (files.length > 0) onFilesSelected(files);
    },
    [disabled, onFilesSelected],
  );

  const handleClick = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) onFilesSelected(files);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={handleClick}
      className={cn(
        "relative cursor-pointer rounded-[28px] border-2 border-dashed border-border bg-[rgba(255,255,255,0.45)] p-12 text-center transition-all",
        "hover:border-primary/40 hover:bg-[rgba(255,255,255,0.65)]",
        isDragging && "border-primary scale-[1.01] bg-primary/5",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.txt"
        multiple
        className="hidden"
        onChange={handleFileInput}
        disabled={disabled}
      />

      <div className="flex flex-col items-center gap-4">
        <div
          className={cn(
            "flex size-14 items-center justify-center rounded-2xl border border-border bg-card transition-colors",
            isDragging && "border-primary bg-primary/10",
          )}
        >
          {isDragging ? (
            <FileText className="size-6 text-primary" />
          ) : (
            <Upload className="size-6 text-muted-foreground" />
          )}
        </div>

        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            {isDragging ? "Drop files here" : "Drag & drop files here"}
          </p>
          <p className="text-xs text-muted-foreground">
            PDF or TXT &mdash; max 50MB per file
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-px w-8 bg-border" />
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
            or
          </span>
          <span className="h-px w-8 bg-border" />
        </div>

        <button
          type="button"
          disabled={disabled}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm transition",
            "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            "disabled:cursor-not-allowed disabled:opacity-60",
          )}
          onClick={(e) => {
            e.stopPropagation();
            handleClick();
          }}
        >
          <X className="size-3.5" />
          Browse files
        </button>
      </div>
    </div>
  );
}
