import type { ComponentPropsWithoutRef } from "react";
import { labelStyles, type LabelSize, type LabelTone } from "@/lib/ui/variants";

export interface LabelProps extends ComponentPropsWithoutRef<"label"> {
  tone?: LabelTone;
  size?: LabelSize;
}

export function Label({
  tone = "primary",
  size = "sm",
  className,
  ...props
}: LabelProps) {
  return (
    <label className={labelStyles({ tone, size, className })} {...props} />
  );
}
