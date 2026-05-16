import { Badge } from "@/components/ui/badge";

export function Topbar() {
  return (
    <header className="flex flex-col gap-4 rounded-[26px] border border-border bg-[rgba(255,255,255,0.45)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div>
        <p className="text-xs uppercase tracking-[0.32em] text-muted-foreground">Research Console</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Initial dashboard shell for retrieval and grounding experiments.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">FastAPI</Badge>
        <Badge variant="outline">MongoDB</Badge>
        <Badge variant="outline">Next.js</Badge>
      </div>
    </header>
  );
}
