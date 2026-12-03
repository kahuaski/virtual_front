import { cn } from "./cn";

export type ButtonVariant =
  "primary" | "secondary" | "accent" | "outline" | "ghost" | "inverse";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

const BUTTON_BASE =
  "inline-flex select-none touch-manipulation items-center justify-center gap-2 rounded-ui border border-transparent font-sans font-semibold whitespace-nowrap transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-out-ui)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:active:scale-100";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-foreground shadow-low hover:bg-primary-hover",
  secondary:
    "border-primary-line bg-surface text-primary-strong shadow-low hover:bg-primary-soft",
  accent:
    "bg-accent text-accent-foreground shadow-low hover:bg-accent-strong hover:text-ink-foreground",
  outline:
    "border-line bg-surface text-foreground shadow-low hover:border-primary-line hover:bg-primary-soft/50 hover:text-primary-strong",
  ghost:
    "border-transparent bg-transparent text-muted shadow-none hover:bg-background hover:text-foreground",
  inverse:
    "border-ink-foreground/20 bg-ink-foreground/10 text-ink-foreground shadow-none hover:border-ink-foreground/35 hover:bg-ink-foreground/15 focus-visible:outline-ink-foreground",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "min-h-8 px-3 py-1.5 text-xs",
  md: "min-h-10 px-4 py-2 text-sm",
  lg: "min-h-11 px-5 py-2.5 text-base",
  icon: "h-9 w-9 p-0",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    BUTTON_BASE,
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    fullWidth && "w-full",
    className,
  );
}

export type CardTone = "default" | "primary" | "danger" | "success" | "accent";
export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardStyleOptions {
  tone?: CardTone;
  padding?: CardPadding;
  interactive?: boolean;
  className?: string;
}

const CARD_TONES: Record<CardTone, string> = {
  default: "border-line bg-surface",
  primary: "border-primary-line bg-surface",
  danger: "border-danger bg-surface",
  success: "border-success bg-surface",
  accent: "border-accent-line bg-accent-soft/45",
};

const CARD_PADDINGS: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function cardStyles({
  tone = "default",
  padding = "md",
  interactive = false,
  className,
}: CardStyleOptions = {}): string {
  return cn(
    "rounded-ui border shadow-low",
    CARD_TONES[tone],
    CARD_PADDINGS[padding],
    interactive &&
      "transition-[border-color,background-color,transform] duration-150 ease-[var(--ease-out-ui)] hover:border-primary hover:bg-primary-soft/35 active:scale-[0.99]",
    className,
  );
}

export type BadgeVariant =
  "neutral" | "primary" | "success" | "danger" | "accent";

export type BadgeSize = "sm" | "md";

export interface BadgeStyleOptions {
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  neutral: "border-line bg-surface text-muted",
  primary: "border-primary-line bg-primary-soft/60 text-primary-strong",
  success: "border-success/40 bg-surface text-success",
  danger: "border-danger/40 bg-surface text-danger",
  accent: "border-accent-line bg-accent-soft text-accent-strong",
};

const BADGE_SIZES: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-[11px]",
  md: "px-2.5 py-1 text-xs",
};

export function badgeStyles({
  variant = "neutral",
  size = "md",
  className,
}: BadgeStyleOptions = {}): string {
  return cn(
    "inline-flex items-center gap-1.5 rounded-ui border font-semibold whitespace-nowrap",
    BADGE_VARIANTS[variant],
    BADGE_SIZES[size],
    className,
  );
}

export type FieldControlTone = "default" | "primary";
export type FieldControlSize = "sm" | "md";

export interface FieldControlStyleOptions {
  tone?: FieldControlTone;
  size?: FieldControlSize;
  className?: string;
}

const FIELD_CONTROL_TONES: Record<FieldControlTone, string> = {
  default: "border-line hover:border-muted/50",
  primary: "border-primary-line hover:border-primary",
};

const FIELD_CONTROL_SIZES: Record<FieldControlSize, string> = {
  sm: "px-3 py-2 text-xs",
  md: "px-3 py-2 text-sm",
};

export function fieldControlStyles({
  tone = "primary",
  size = "md",
  className,
}: FieldControlStyleOptions = {}): string {
  return cn(
    "w-full rounded-ui border bg-surface text-foreground outline-none transition-[border-color,box-shadow,background-color] duration-150 ease-[var(--ease-out-ui)] placeholder:text-muted/75 focus:border-primary-strong focus:ring-2 focus:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-danger aria-[invalid=true]:focus:border-danger aria-[invalid=true]:focus:ring-danger/25",
    FIELD_CONTROL_TONES[tone],
    FIELD_CONTROL_SIZES[size],
    className,
  );
}

export type LabelTone = "primary" | "muted";
export type LabelSize = "xs" | "sm";

export interface LabelStyleOptions {
  tone?: LabelTone;
  size?: LabelSize;
  className?: string;
}

const LABEL_TONES: Record<LabelTone, string> = {
  primary: "text-primary-strong",
  muted: "text-muted",
};

const LABEL_SIZES: Record<LabelSize, string> = {
  xs: "text-[11px] tracking-wider",
  sm: "text-xs tracking-wide",
};

export function labelStyles({
  tone = "primary",
  size = "sm",
  className,
}: LabelStyleOptions = {}): string {
  return cn(
    "block font-semibold uppercase",
    LABEL_TONES[tone],
    LABEL_SIZES[size],
    className,
  );
}

export type SpinnerSize = "sm" | "md" | "lg";

const SPINNER_SIZES: Record<SpinnerSize, string> = {
  sm: "h-4 w-4",
  md: "h-8 w-8",
  lg: "h-10 w-10",
};

export function spinnerStyles(
  size: SpinnerSize = "md",
  className?: string,
): string {
  return cn(
    "inline-block animate-spin rounded-full border-2 border-primary-line border-t-primary",
    SPINNER_SIZES[size],
    className,
  );
}

export type NavLinkVariant = "subtle" | "solid";

export interface NavLinkStyleOptions {
  active: boolean;
  variant?: NavLinkVariant;
  className?: string;
}

export function navLinkStyles({
  active,
  variant = "subtle",
  className,
}: NavLinkStyleOptions): string {
  const stateClasses = active
    ? variant === "solid"
      ? "border-primary bg-primary font-semibold text-primary-foreground shadow-low"
      : "border-primary-line bg-primary-soft font-semibold text-primary-strong"
    : "border-transparent text-muted hover:border-line hover:bg-background hover:text-foreground";

  return cn(
    "flex min-h-10 select-none touch-manipulation items-center justify-between gap-2.5 rounded-ui border px-3 py-2 text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[var(--ease-out-ui)] active:scale-[0.98]",
    stateClasses,
    className,
  );
}

export type IconBoxTone =
  | "primary"
  | "solid-primary"
  | "success"
  | "accent"
  | "danger"
  | "neutral"
  | "inverse";

export type IconBoxSize = "sm" | "md" | "lg";

export interface IconBoxStyleOptions {
  tone?: IconBoxTone;
  size?: IconBoxSize;
  className?: string;
}

const ICON_BOX_TONES: Record<IconBoxTone, string> = {
  primary: "border border-primary-line bg-primary-soft text-primary-strong",
  "solid-primary": "border border-primary bg-primary text-primary-foreground",
  success: "border border-success/30 bg-surface text-success",
  accent: "border border-accent-line bg-accent-soft text-accent-strong",
  danger: "border border-danger/30 bg-surface text-danger",
  neutral: "border border-line bg-background text-muted",
  inverse:
    "border border-ink-foreground/15 bg-ink-foreground/10 text-ink-foreground",
};

const ICON_BOX_SIZES: Record<IconBoxSize, string> = {
  sm: "h-8 w-8",
  md: "h-9 w-9",
  lg: "h-10 w-10",
};

export function iconBoxStyles({
  tone = "primary",
  size = "md",
  className,
}: IconBoxStyleOptions = {}): string {
  return cn(
    "inline-flex shrink-0 items-center justify-center rounded-ui",
    ICON_BOX_TONES[tone],
    ICON_BOX_SIZES[size],
    className,
  );
}

export type SurfacePanelTone = "ink" | "tinted" | "surface";

export interface SurfacePanelStyleOptions {
  tone?: SurfacePanelTone;
  className?: string;
}

const SURFACE_PANEL_TONES: Record<SurfacePanelTone, string> = {
  ink: "border border-foreground bg-foreground text-ink-foreground shadow-low",
  tinted: "border border-primary-line/80 bg-primary-soft/55 text-foreground",
  surface: "border border-line bg-surface text-foreground shadow-low",
};

export function surfacePanelStyles({
  tone = "surface",
  className,
}: SurfacePanelStyleOptions = {}): string {
  return cn("rounded-ui", SURFACE_PANEL_TONES[tone], className);
}
