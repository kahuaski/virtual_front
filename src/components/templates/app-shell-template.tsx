import type { ReactNode } from "react";
import { DashboardNavbar } from "@/components/organisms/dashboard/dashboard-navbar";
import { DashboardSidebar } from "@/components/organisms/dashboard/dashboard-sidebar";

interface AppShellTemplateProps {
  children: ReactNode;
}

export function AppShellTemplate({ children }: AppShellTemplateProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <DashboardNavbar />
      <div className="flex flex-1">
        <DashboardSidebar />
        <main className="flex-1">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 sm:px-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
