import type { ComponentPropsWithoutRef } from "react";
import {
  badgeStyles,
  type BadgeSize,
  type BadgeVariant,
} from "@/lib/ui/variants";

export type { BadgeSize, BadgeVariant };

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  variant?: BadgeVariant;
  size?: BadgeSize;
}

export function Badge({
  variant = "neutral",
  size = "md",
  className,
  ...props
}: BadgeProps) {
  return (
    <span className={badgeStyles({ variant, size, className })} {...props} />
  );
}
