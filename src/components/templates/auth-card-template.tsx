import type { ReactNode } from "react";
import { Card } from "@/components/atoms/card";
import { SectionHeader } from "@/components/molecules/section-header";

interface AuthCardTemplateProps {
  eyebrow: string;
  title: string;
  titleAs?: "h1" | "h2";
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthCardTemplate({
  eyebrow,
  title,
  titleAs = "h1",
  description,
  children,
  footer,
}: AuthCardTemplateProps) {
  return (
    <Card
      as="section"
      tone="primary"
      padding="none"
      className="w-full max-w-md overflow-hidden"
    >
      <div className="h-1 bg-accent" />
      <div className="p-5 sm:p-8">
        <SectionHeader
          eyebrow={eyebrow}
          eyebrowTone="accent"
          title={title}
          titleAs={titleAs}
          titleTone="primary"
          titleSize={titleAs === "h1" ? "md" : "sm"}
          description={description}
        />

        {children}

        {footer ? <div className="mt-6">{footer}</div> : null}
      </div>
    </Card>
  );
}
