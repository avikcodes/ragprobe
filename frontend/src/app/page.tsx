import { OverviewCard } from "@/components/dashboard/overview-card";
import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";
import { AppShell } from "@/components/layout/app-shell";
import { SectionHeader } from "@/components/layout/section-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <AppShell>
      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <div className="rounded-[32px] border border-border bg-card p-8 panel-shadow backdrop-blur">
          <Badge>Step 1 Scaffold</Badge>
          <div className="mt-6 space-y-5">
            <p className="font-heading text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
              RAGProbe
            </p>
            <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
              A research-focused platform for evaluating retrieval-augmented generation systems
              across retrieval quality, answer grounding, experiment history, and reproducible
              result inspection.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button>Open Dashboard</Button>
            <Button variant="secondary">Configure Backend</Button>
          </div>
        </div>
        <OverviewCard />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[28px] border border-border bg-card p-6 panel-shadow">
          <SectionHeader
            eyebrow="Upload Workspace"
            title="Upload section placeholder"
            description="Documents, benchmark sets, and evaluation runs will be staged here in later steps."
          />
          <div className="mt-6 rounded-[24px] border border-dashed border-border bg-[rgba(255,255,255,0.45)] p-8 text-sm text-muted-foreground">
            Drag-and-drop upload flows, parsing progress, and source set metadata will live in
            this panel.
          </div>
        </div>
        <PlaceholderPanel
          eyebrow="Research Workflow"
          title="Experiment control surface"
          description="Future modules for retriever selection, evaluator tuning, and comparison runs slot into this shell."
          items={["Dataset registry placeholder", "Prompt strategy placeholder", "Result export placeholder"]}
        />
      </section>
    </AppShell>
  );
}
