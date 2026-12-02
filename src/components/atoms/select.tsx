import type { ComponentPropsWithRef } from "react";
import {
  fieldControlStyles,
  type FieldControlSize,
  type FieldControlTone,
} from "@/lib/ui/variants";

export interface SelectProps extends Omit<
  ComponentPropsWithRef<"select">,
  "size"
> {
  tone?: FieldControlTone;
  controlSize?: FieldControlSize;
}

export function Select({
  tone = "primary",
  controlSize = "md",
  className,
  ...props
}: SelectProps) {
  return (
    <select
      className={fieldControlStyles({ tone, size: controlSize, className })}
      {...props}
    />
  );
}
