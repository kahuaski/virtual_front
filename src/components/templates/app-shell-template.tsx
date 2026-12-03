import type { ReactNode } from "react";
import { DashboardNavbar } from "@/components/organisms/dashboard/dashboard-navbar";
import { DashboardSidebar } from "@/components/organisms/dashboard/dashboard-sidebar";

interface AppShellTemplateProps {
  children: ReactNode;
}

export function AppShellTemplate({ children }: AppShellTemplateProps) {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      <DashboardSidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <DashboardNavbar />
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:gap-6 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
