import { describe, expect, it } from "vitest";
import { cn } from "./cn";
import {
  badgeStyles,
  buttonStyles,
  cardStyles,
  fieldControlStyles,
  iconBoxStyles,
  labelStyles,
  navLinkStyles,
  spinnerStyles,
  surfacePanelStyles,
} from "./variants";

describe("UI style composition helpers", () => {
  it("cn une clases válidas y descarta valores falsy", () => {
    expect(cn("flex", false, null, undefined, "gap-2", "")).toBe("flex gap-2");
  });

  it("buttonStyles compone variantes Tailwind con feedback táctil sin CSS directo", () => {
    const primary = buttonStyles({ variant: "primary", size: "sm" });
    expect(primary).toContain("bg-primary");
    expect(primary).toContain("active:scale-[0.97]");
    expect(primary).toContain("touch-manipulation");
    expect(primary).toContain("min-h-8");

    const fullOutline = buttonStyles({
      variant: "outline",
      fullWidth: true,
      className: "mt-3",
    });
    expect(fullOutline).toContain("border-line");
    expect(fullOutline).toContain("w-full");
    expect(fullOutline).toContain("mt-3");
  });

  it("cardStyles y badgeStyles respetan tokens globales y modo interactivo", () => {
    const interactiveCard = cardStyles({
      tone: "primary",
      padding: "sm",
      interactive: true,
    });
    expect(interactiveCard).toContain("border-primary-line");
    expect(interactiveCard).toContain("p-4");
    expect(interactiveCard).toContain("hover:border-primary");

    const badge = badgeStyles({ variant: "accent", size: "sm" });
    expect(badge).toContain("bg-accent-soft");
    expect(badge).toContain("text-accent-strong");
    expect(badge).toContain("text-[11px]");
  });

  it("fieldControlStyles, labelStyles, navLinkStyles, iconBoxStyles y spinnerStyles generan clases consistentes", () => {
    expect(fieldControlStyles({ tone: "default", size: "sm" })).toContain(
      "border-line",
    );
    expect(labelStyles({ tone: "muted", size: "xs" })).toContain("text-muted");
    expect(navLinkStyles({ active: true, variant: "solid" })).toContain(
      "bg-primary",
    );
    expect(navLinkStyles({ active: false })).toContain("text-muted");
    expect(iconBoxStyles({ tone: "solid-primary", size: "lg" })).toContain(
      "h-10 w-10",
    );
    expect(iconBoxStyles({ tone: "inverse" })).toContain(
      "text-primary-foreground",
    );
    expect(buttonStyles({ variant: "inverse" })).toContain(
      "text-primary-foreground",
    );
    expect(surfacePanelStyles({ tone: "ink" })).toContain("bg-foreground");
    expect(spinnerStyles("sm")).toContain("h-4 w-4");
  });
});
