import { spinnerStyles, type SpinnerSize } from "@/lib/ui/variants";

export type { SpinnerSize };

export interface SpinnerProps {
  size?: SpinnerSize;
  className?: string;
}

export function Spinner({ size = "md", className }: SpinnerProps) {
  return <span aria-hidden="true" className={spinnerStyles(size, className)} />;
}
