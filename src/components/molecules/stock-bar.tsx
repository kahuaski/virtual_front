import { cn } from "@/lib/ui/cn";

export type StockHealth = "optimal" | "low" | "out" | "none";

export function getStockHealth(stock: number | null): StockHealth {
  if (stock === null) {
    return "none";
  }

  if (stock <= 0) {
    return "out";
  }

  if (stock <= 10) {
    return "low";
  }

  return "optimal";
}

const healthMeta: Record<
  StockHealth,
  { label: string; countClass: string; barClass: string; width: number }
> = {
  optimal: {
    label: "Óptimo",
    countClass: "text-foreground",
    barClass: "bg-primary",
    width: 85,
  },
  low: {
    label: "Stock bajo",
    countClass: "text-accent-strong",
    barClass: "bg-accent",
    width: 30,
  },
  out: {
    label: "Agotado",
    countClass: "text-danger",
    barClass: "bg-danger",
    width: 6,
  },
  none: {
    label: "Sin inventario",
    countClass: "text-muted",
    barClass: "bg-line",
    width: 0,
  },
};

export interface StockBarProps {
  stock: number | null;
  kind: string;
}

export function StockBar({ stock, kind }: StockBarProps) {
  const health = getStockHealth(stock);
  const meta = healthMeta[health];
  const barWidth =
    stock !== null && stock > 10
      ? Math.min(100, Math.max(45, stock))
      : meta.width;

  return (
    <div className="w-full min-w-0 md:min-w-[160px]">
      <div className="flex items-baseline justify-between gap-2">
        <span className={cn("text-sm font-bold tabular-nums", meta.countClass)}>
          {stock !== null ? `${stock} u.` : "—"}
        </span>
        <span className="text-[11px] font-medium text-muted">{meta.label}</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-ui bg-line">
        <div
          className={cn(
            "h-full rounded-ui transition-[width] duration-200 ease-[var(--ease-out-ui)]",
            meta.barClass,
          )}
          style={{ width: `${barWidth}%` }}
        />
      </div>
      <p className="mt-1 text-[11px] text-muted">Modelo: {kind}</p>
    </div>
  );
}
