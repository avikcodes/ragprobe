import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/", label: "Overview" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/upload", label: "Upload" },
  { href: "/results", label: "Results" },
  { href: "/history", label: "History" },
];

export function Sidebar() {
  return (
    <aside className="hidden w-[280px] shrink-0 rounded-[32px] border border-border bg-[rgba(27,29,26,0.94)] p-6 text-stone-100 panel-shadow lg:flex lg:flex-col">
      <div className="space-y-4">
        <Badge variant="inverted">Research Platform</Badge>
        <div>
          <p className="font-heading text-3xl font-semibold tracking-tight">RAGProbe</p>
          <p className="mt-2 text-sm leading-6 text-stone-300">
            Evaluate retrieval pipelines with a workspace designed for iterative experiments.
          </p>
        </div>
      </div>

      <nav className="mt-10 flex flex-col gap-2">
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-2xl border border-transparent px-4 py-3 text-sm text-stone-300 transition",
              "hover:border-white/10 hover:bg-white/5 hover:text-white",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto rounded-[24px] border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.3em] text-stone-400">Next Phase</p>
        <p className="mt-3 text-sm leading-6 text-stone-200">
          Connect datasets, evaluators, and trace views without changing the shell architecture.
        </p>
      </div>
    </aside>
  );
}
