type PlaceholderPanelProps = {
  eyebrow: string;
  title: string;
  description: string;
  items: string[];
};

export function PlaceholderPanel({
  eyebrow,
  title,
  description,
  items,
}: PlaceholderPanelProps) {
  return (
    <section className="rounded-[28px] border border-border bg-card p-6 panel-shadow">
      <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{eyebrow}</p>
      <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">{description}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <div
            key={item}
            className="rounded-[20px] border border-border bg-[rgba(255,255,255,0.42)] px-4 py-4 text-sm text-muted-foreground"
          >
            {item}
          </div>
        ))}
      </div>
    </section>
  );
}
