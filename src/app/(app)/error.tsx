"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import { AlertTriangleIcon, RefreshIcon } from "@/components/atoms/icons";
import { iconBoxStyles } from "@/lib/ui/variants";

export default function DashboardErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[DashboardErrorBoundary]", error);
  }, [error]);

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl items-center justify-center py-8">
      <Card tone="danger" padding="lg" className="w-full space-y-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className={iconBoxStyles({ tone: "danger", size: "md" })}
          >
            <AlertTriangleIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-danger uppercase">
              Error inesperado en el panel
            </p>
            <h1 className="mt-1 font-display text-2xl text-foreground">
              No pudimos mostrar esta sección
            </h1>
            <p className="mt-1.5 text-sm leading-6 text-muted">
              Ocurrió un problema temporal al cargar o procesar esta vista.
              Puedes reintentar ahora o volver al inicio del panel.
            </p>
            {error.digest ? (
              <p className="mt-2 font-mono text-[11px] text-muted">
                Referencia: {error.digest}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <Button variant="primary" size="sm" onClick={reset}>
            <RefreshIcon className="h-3.5 w-3.5" />
            Reintentar vista
          </Button>
          <ButtonLink href="/dashboard" variant="outline" size="sm">
            Volver a Visión General
          </ButtonLink>
        </div>
      </Card>
    </section>
  );
}
