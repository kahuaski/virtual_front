import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type CardTone = "default" | "primary" | "danger" | "success";
export type CardPadding = "none" | "sm" | "md" | "lg";

const toneClasses: Record<CardTone, string> = {
  default: "border-line",
  primary: "border-primary-line",
  danger: "border-danger",
  success: "border-success",
};

const paddingClasses: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  as?: "div" | "section" | "article";
  tone?: CardTone;
  padding?: CardPadding;
  children: ReactNode;
}

export function Card({
  as = "div",
  tone = "default",
  padding = "md",
  className = "",
  children,
  ...props
}: CardProps) {
  const Component = as;

  return (
    <Component
      className={`rounded-ui border bg-surface shadow-low ${toneClasses[tone]} ${paddingClasses[padding]} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
