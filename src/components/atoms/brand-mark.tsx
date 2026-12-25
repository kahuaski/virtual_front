import Image from "next/image";
import { BRAND } from "@/lib/branding";
import { cn } from "@/lib/ui/cn";

interface BrandMarkProps {
  size?: "sm" | "md";
  tone?: "light" | "dark";
  className?: string;
}

const sizeClasses = {
  sm: "h-8 w-8 p-1",
  md: "h-10 w-10 p-1.5",
} as const;

const imagePx = {
  sm: 24,
  md: 28,
} as const;

export function BrandMark({
  size = "sm",
  tone = "light",
  className,
}: BrandMarkProps) {
  const px = imagePx[size];

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-ui border shadow-xs",
        tone === "dark"
          ? "border-ink-foreground/15 bg-surface"
          : "border-primary-line/70 bg-surface",
        sizeClasses[size],
        className,
      )}
    >
      <Image
        src={BRAND.logoPath}
        alt={BRAND.name}
        width={px}
        height={px}
        priority
        className="h-full w-full object-contain"
      />
    </span>
  );
}
