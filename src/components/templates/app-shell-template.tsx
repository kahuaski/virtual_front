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
          <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-3 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:gap-5 sm:px-4 sm:py-4 lg:px-5 lg:py-5">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
