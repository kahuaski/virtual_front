import type { ComponentPropsWithRef } from "react";

export type InputProps = ComponentPropsWithRef<"input">;

export function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`w-full rounded-ui border border-primary-line bg-surface px-3 py-2 text-sm text-foreground transition outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/30 aria-[invalid=true]:border-danger aria-[invalid=true]:focus:border-danger aria-[invalid=true]:focus:ring-danger/30 ${className}`.trim()}
      {...props}
    />
  );
}
