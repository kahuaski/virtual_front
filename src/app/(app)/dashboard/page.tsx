import { AuthStatusCard } from "@/components/organisms/auth/auth-status-card";
import { DashboardOverview } from "@/components/organisms/dashboard/dashboard-overview";

export default function DashboardPage() {
  return (
    <>
      <DashboardOverview />
      <AuthStatusCard />
    </>
  );
}
