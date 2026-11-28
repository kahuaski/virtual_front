import type { ComponentPropsWithoutRef } from "react";

export type BadgeVariant = "neutral" | "primary" | "success" | "danger";

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "border-line text-muted",
  primary: "border-primary-line text-primary-strong",
  success: "border-success text-success",
  danger: "border-danger text-danger",
};

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  variant?: BadgeVariant;
}

export function Badge({
  variant = "neutral",
  className = "",
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-ui border bg-surface px-2.5 py-1 text-xs font-semibold ${variantClasses[variant]} ${className}`.trim()}
      {...props}
    />
  );
}
