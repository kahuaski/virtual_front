import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cardStyles, type CardPadding, type CardTone } from "@/lib/ui/variants";

export type { CardPadding, CardTone };

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  as?: "div" | "section" | "article";
  tone?: CardTone;
  padding?: CardPadding;
  interactive?: boolean;
  children: ReactNode;
}

export function Card({
  as = "div",
  tone = "default",
  padding = "md",
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  const Component = as;

  return (
    <Component
      className={cardStyles({ tone, padding, interactive, className })}
      {...props}
    >
      {children}
    </Component>
  );
}
