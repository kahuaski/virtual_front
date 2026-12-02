import type { ReactNode } from "react";
import { DashboardNavbar } from "@/components/organisms/dashboard/dashboard-navbar";
import { DashboardSidebar } from "@/components/organisms/dashboard/dashboard-sidebar";

interface AppShellTemplateProps {
  children: ReactNode;
}

export function AppShellTemplate({ children }: AppShellTemplateProps) {
  return (
    <div className="flex min-h-dvh flex-1 overflow-x-clip bg-primary-soft/20">
      <DashboardSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardNavbar />
        <main className="flex-1">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:gap-6 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
