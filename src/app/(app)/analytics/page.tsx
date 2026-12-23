import { Suspense } from "react";
import { Card } from "@/components/atoms/card";
import { AnalyticsWorkspace } from "@/components/organisms/analytics/analytics-workspace";

function AnalyticsSkeleton() {
  return (
    <section
      aria-label="Cargando analítica"
      className="min-w-0 animate-pulse space-y-5 sm:space-y-6"
    >
      <div className="space-y-2">
        <div className="h-8 w-56 rounded-ui bg-line/70" />
        <div className="h-4 w-96 max-w-full rounded-ui bg-line/50" />
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card padding="md" className="h-64 lg:col-span-8">
          <div className="h-full w-full rounded-ui bg-background/60" />
        </Card>
        <Card padding="md" className="h-64 lg:col-span-4">
          <div className="h-full w-full rounded-ui bg-background/60" />
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card padding="md" className="h-28">
          <div className="h-full w-full rounded-ui bg-background/60" />
        </Card>
        <Card padding="md" className="h-28">
          <div className="h-full w-full rounded-ui bg-background/60" />
        </Card>
        <Card padding="md" className="h-28">
          <div className="h-full w-full rounded-ui bg-background/60" />
        </Card>
      </div>
    </section>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<AnalyticsSkeleton />}>
      <AnalyticsWorkspace />
    </Suspense>
  );
}
