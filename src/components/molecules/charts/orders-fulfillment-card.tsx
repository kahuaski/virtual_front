import { ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  PackageIcon,
} from "@/components/atoms/icons";

export interface OrdersFulfillmentCardProps {
  pendingCount: number;
  processedCount: number;
  cancelledCount: number;
  pendingAmountLabel?: string;
}

export function OrdersFulfillmentCard({
  pendingCount,
  processedCount,
  cancelledCount,
  pendingAmountLabel,
}: OrdersFulfillmentCardProps) {
  const buckets = [
    {
      key: "pending",
      label: "Pendientes",
      count: pendingCount,
      circleClass:
        "bg-accent-soft text-accent-strong border border-accent-line/70",
      icon: <PackageIcon className="h-5 w-5" />,
    },
    {
      key: "processed",
      label: "Procesadas",
      count: processedCount,
      circleClass:
        "bg-primary-soft text-primary-strong border border-primary-line/70",
      icon: <CheckCircleIcon className="h-5 w-5" />,
    },
    {
      key: "cancelled",
      label: "Canceladas",
      count: cancelledCount,
      circleClass: "bg-danger/10 text-danger border border-danger/25",
      icon: <AlertTriangleIcon className="h-5 w-5" />,
    },
  ];

  return (
    <Card padding="md" className="flex h-full flex-col justify-between gap-5">
      <div>
        <h2 className="font-display text-xl text-foreground sm:text-2xl">
          Órdenes y estado
        </h2>
        <p className="mt-0.5 text-xs text-muted">
          Distribución del periodo consultado.
        </p>
      </div>

      <div className="grid grid-cols-3 divide-x divide-line/80 text-center tabular-nums">
        {buckets.map((bucket) => (
          <div
            key={bucket.key}
            className="flex flex-col items-center px-2 py-1"
          >
            <span
              aria-hidden="true"
              className={`flex h-12 w-12 items-center justify-center rounded-full ${bucket.circleClass}`}
            >
              {bucket.icon}
            </span>
            <p className="mt-3 text-2xl font-extrabold text-foreground">
              {bucket.count}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-muted">
              {bucket.label}
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <ButtonLink
          href="/orders"
          variant="primary"
          size="md"
          className="w-full justify-center"
        >
          Ver órdenes
          <ArrowRightIcon className="h-4 w-4" />
        </ButtonLink>
        <p className="text-center text-[11px] text-muted tabular-nums">
          {pendingAmountLabel
            ? `Por cobrar en pendientes: ${pendingAmountLabel}`
            : "Sincronizado en tiempo real con la API."}
        </p>
      </div>
    </Card>
  );
}
