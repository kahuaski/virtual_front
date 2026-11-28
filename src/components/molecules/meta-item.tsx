import type { ReactNode } from "react";
import { Card } from "@/components/atoms/card";

export interface MetaItemProps {
  label: string;
  value: ReactNode;
  variant?: "plain" | "card";
  truncate?: boolean;
}

export function MetaItem({
  label,
  value,
  variant = "plain",
  truncate = false,
}: MetaItemProps) {
  const content = (
    <>
      <dt className="text-xs font-semibold tracking-wide text-muted uppercase">
        {label}
      </dt>
      <dd
        className={`${variant === "card" ? "mt-2" : "mt-1"} ${truncate ? "truncate" : ""} text-sm font-medium text-foreground`.trim()}
      >
        {value}
      </dd>
    </>
  );

  if (variant === "card") {
    return (
      <Card padding="none" className="p-5">
        {content}
      </Card>
    );
  }

  return <div>{content}</div>;
}
