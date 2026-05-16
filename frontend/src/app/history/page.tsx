import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";
import { AppShell } from "@/components/layout/app-shell";
import { SectionHeader } from "@/components/layout/section-header";

export default function HistoryPage() {
  return (
    <AppShell>
      <SectionHeader
        eyebrow="History"
        title="Experiment history placeholder"
        description="Future experiment lineage, dataset provenance, and rerun metadata will be tracked here."
      />
      <PlaceholderPanel
        eyebrow="Run Archive"
        title="History timeline scaffold"
        description="This area will later list previous runs, configurations, timestamps, and linked result artifacts."
        items={["Run timeline placeholder", "Dataset provenance placeholder", "Rerun action placeholder"]}
      />
    </AppShell>
  );
}
