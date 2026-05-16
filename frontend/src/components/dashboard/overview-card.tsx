export function OverviewCard() {
  return (
    <aside className="rounded-[32px] border border-border bg-[rgba(23,25,22,0.92)] p-7 text-stone-100 panel-shadow">
      <p className="text-xs uppercase tracking-[0.32em] text-stone-400">Platform Snapshot</p>
      <div className="mt-6 grid gap-4">
        <div className="rounded-[22px] border border-white/10 bg-white/5 p-5">
          <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Backend</p>
          <p className="mt-3 text-sm leading-6 text-stone-200">
            Async FastAPI service with lifespan-managed MongoDB connectivity and versioned routes.
          </p>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/5 p-5">
          <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Frontend</p>
          <p className="mt-3 text-sm leading-6 text-stone-200">
            App Router dashboard shell with reusable layouts, placeholder sections, and API client
            wiring points.
          </p>
        </div>
      </div>
    </aside>
  );
}
