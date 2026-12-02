import type { ReactNode } from "react";
import { Card, type CardPadding, type CardTone } from "@/components/atoms/card";
import { cn } from "@/lib/ui/cn";

const messageClasses: Record<CardTone, string> = {
  default: "text-muted",
  primary: "font-medium text-primary-strong",
  accent: "font-medium text-accent-strong",
  danger: "font-medium text-danger",
  success: "font-medium text-success",
};

export interface StateCardProps {
  title?: string;
  titleAs?: "h1" | "h2";
  message: string;
  tone?: CardTone;
  padding?: CardPadding;
  role?: "alert" | "status";
  className?: string;
  children?: ReactNode;
}

export function StateCard({
  title,
  titleAs = "h2",
  message,
  tone = "default",
  padding = "lg",
  role,
  className = "",
  children,
}: StateCardProps) {
  const Heading = titleAs;

  return (
    <Card as="section" tone={tone} padding={padding} className={className}>
      {title ? (
        <Heading className="font-display text-2xl text-foreground">
          {title}
        </Heading>
      ) : null}
      <p
        role={role}
        className={cn(
          "text-sm",
          title ? "mt-3 leading-6 text-muted" : messageClasses[tone],
        )}
      >
        {message}
      </p>
      {children ? <div className="mt-4">{children}</div> : null}
    </Card>
  );
}
