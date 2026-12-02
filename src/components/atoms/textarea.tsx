import type { ComponentPropsWithRef } from "react";
import {
  fieldControlStyles,
  type FieldControlSize,
  type FieldControlTone,
} from "@/lib/ui/variants";

export interface TextareaProps extends ComponentPropsWithRef<"textarea"> {
  tone?: FieldControlTone;
  controlSize?: FieldControlSize;
}

export function Textarea({
  tone = "primary",
  controlSize = "md",
  className,
  ...props
}: TextareaProps) {
  return (
    <textarea
      className={fieldControlStyles({ tone, size: controlSize, className })}
      {...props}
    />
  );
}
