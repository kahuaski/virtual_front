"use client";

import { Card } from "@/components/atoms/card";
import { Spinner } from "@/components/atoms/spinner";
import { useGlobalLoading } from "@/hooks/feedback/use-global-loading";

export function GlobalLoader() {
  const isLoading = useGlobalLoading();

  if (!isLoading) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface/80 px-6 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Card
        tone="primary"
        padding="none"
        className="flex flex-col items-center gap-4 px-8 py-6"
      >
        <Spinner size="md" />
        <p className="text-sm font-medium text-primary-strong">Cargando…</p>
      </Card>
    </div>
  );
}
