import { MetricCard } from "@/components/dashboard/metric-card";
import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";
import { AppShell } from "@/components/layout/app-shell";
import { SectionHeader } from "@/components/layout/section-header";

const metrics = [
  { label: "Experiments", value: "00", detail: "No runs tracked yet" },
  { label: "Datasets", value: "00", detail: "Awaiting uploads" },
  { label: "Evaluators", value: "03", detail: "Planned: faithfulness, retrieval, drift" },
];

export default function DashboardPage() {
  return (
    <AppShell>
      <SectionHeader
        eyebrow="Dashboard"
        title="Research control center"
        description="A starter dashboard for experiment orchestration, health monitoring, and evaluation workflow planning."
      />
      <section className="grid gap-4 md:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </section>
      <section className="grid gap-6 xl:grid-cols-2">
        <PlaceholderPanel
          eyebrow="API State"
          title="Backend monitoring placeholder"
          description="Surface API health, MongoDB status, and future ingestion task state here."
          items={["GET /api/v1/health", "GET /api/v1/health/db", "Background job metrics placeholder"]}
        />
        <PlaceholderPanel
          eyebrow="Evaluation Runs"
          title="Pipeline queue placeholder"
          description="Later steps can visualize queued runs, output artifacts, and result comparisons."
          items={["Pending runs", "Recent result summaries", "Evaluator trace links"]}
        />
      </section>
    </AppShell>
  );
}
