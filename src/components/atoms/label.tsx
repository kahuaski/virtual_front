import type { ComponentPropsWithoutRef } from "react";

export type LabelProps = ComponentPropsWithoutRef<"label">;

export function Label({ className = "", ...props }: LabelProps) {
  return (
    <label
      className={`block text-xs font-semibold tracking-wide text-primary-strong uppercase ${className}`.trim()}
      {...props}
    />
  );
}
