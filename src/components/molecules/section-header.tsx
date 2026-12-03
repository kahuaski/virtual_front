export type SectionEyebrowTone = "primary" | "accent";
export type SectionTitleTone = "foreground" | "primary";
export type SectionTitleSize = "sm" | "md" | "lg";

const eyebrowToneClasses: Record<SectionEyebrowTone, string> = {
  primary: "text-primary-strong",
  accent: "text-accent-strong",
};

const titleToneClasses: Record<SectionTitleTone, string> = {
  foreground: "text-foreground",
  primary: "text-primary-strong",
};

const titleSizeClasses: Record<SectionTitleSize, string> = {
  sm: "text-2xl",
  md: "text-2xl sm:text-3xl",
  lg: "text-4xl sm:text-5xl",
};

export interface SectionHeaderProps {
  eyebrow?: string;
  eyebrowTone?: SectionEyebrowTone;
  title: string;
  titleAs?: "h1" | "h2";
  titleId?: string;
  titleTone?: SectionTitleTone;
  titleSize?: SectionTitleSize;
  description?: string;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  eyebrowTone = "primary",
  title,
  titleAs = "h2",
  titleId,
  titleTone = "foreground",
  titleSize = "md",
  description,
  className = "",
}: SectionHeaderProps) {
  const Heading = titleAs;

  return (
    <div className={className}>
      {eyebrow ? (
        <p
          className={`text-xs font-semibold tracking-[0.22em] uppercase ${eyebrowToneClasses[eyebrowTone]}`}
        >
          {eyebrow}
        </p>
      ) : null}
      <Heading
        id={titleId}
        className={`${eyebrow ? "mt-3" : ""} font-display ${titleSizeClasses[titleSize]} ${titleToneClasses[titleTone]}`.trim()}
      >
        {title}
      </Heading>
      {description ? (
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
          {description}
        </p>
      ) : null}
    </div>
  );
}
