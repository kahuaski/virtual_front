import type { ComponentPropsWithRef } from "react";
import {
  fieldControlStyles,
  type FieldControlSize,
  type FieldControlTone,
} from "@/lib/ui/variants";

export interface InputProps extends Omit<
  ComponentPropsWithRef<"input">,
  "size"
> {
  tone?: FieldControlTone;
  controlSize?: FieldControlSize;
}

export function Input({
  tone = "primary",
  controlSize = "md",
  className,
  ...props
}: InputProps) {
  return (
    <input
      className={fieldControlStyles({ tone, size: controlSize, className })}
      {...props}
    />
  );
}
