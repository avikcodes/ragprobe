import { ReactNode } from "react";

import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="noise-overlay min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1680px] gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <Sidebar />
        <main className="flex min-w-0 flex-1 flex-col gap-6 rounded-[32px] border border-border bg-[rgba(255,248,239,0.72)] p-4 panel-shadow backdrop-blur sm:p-6">
          <Topbar />
          <div className="flex flex-1 flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
