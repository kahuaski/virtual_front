import type { ReactNode } from "react";
import { ShieldIcon } from "@/components/atoms/icons";
import { iconBoxStyles, surfacePanelStyles } from "@/lib/ui/variants";

interface AuthCardTemplateProps {
  eyebrow?: string;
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
  const Heading = titleAs;

  return (
    <section
      className={surfacePanelStyles({
        tone: "surface",
        className:
          "w-full max-w-4xl overflow-hidden lg:grid lg:min-h-[540px] lg:grid-cols-12",
      })}
    >
      <div className="relative flex flex-col justify-between overflow-hidden bg-foreground px-5 py-4 text-primary-foreground sm:px-8 sm:py-6 lg:col-span-5 lg:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-primary/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 hidden h-56 w-56 rounded-full bg-accent/15 blur-3xl lg:block"
        />

        <div className="relative flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className={iconBoxStyles({
                tone: "solid-primary",
                size: "sm",
                className: "text-xs font-bold",
              })}
            >
              LL
            </span>
            <span className="truncate font-display text-xl tracking-tight text-primary-foreground">
              Llmatiba
            </span>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-ui border border-primary-foreground/15 bg-primary-foreground/5 px-2 py-1 text-[11px] font-medium text-primary-foreground/80">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-success"
            />
            {eyebrow ?? "Admin"}
          </span>
        </div>

        <div className="relative mt-8 hidden lg:block">
          <p className="font-display text-3xl leading-[1.12] tracking-tight text-primary-foreground xl:text-4xl">
            Operación centralizada para tu tienda.
          </p>
          <p className="mt-4 text-sm leading-6 text-primary-foreground/70">
            Administra catálogo, inventario y ofertas con control multi-tenant y
            permisos verificados directamente en la API.
          </p>
        </div>

        <div className="relative mt-8 hidden grid-cols-2 gap-4 border-t border-primary-foreground/15 pt-5 lg:grid">
          <div>
            <p className="text-xs font-semibold text-primary-foreground">
              Control por roles
            </p>
            <p className="mt-1 text-[11px] leading-4 text-primary-foreground/65">
              Acceso exclusivo para perfiles administrativos.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-primary-foreground">
              Sesión protegida
            </p>
            <p className="mt-1 text-[11px] leading-4 text-primary-foreground/65">
              Cookie HttpOnly y token en memoria.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-center bg-surface p-5 sm:p-8 lg:col-span-7 lg:p-10">
        <div className="mx-auto w-full max-w-sm">
          <Heading className="font-display text-3xl tracking-tight text-foreground sm:text-4xl">
            {title}
          </Heading>
          <p className="mt-2 text-sm leading-6 text-muted">{description}</p>

          {children}

          <div className="mt-6 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
            <ShieldIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>Conexión autenticada contra /api/v0</span>
          </div>

          {footer ? <div className="mt-4">{footer}</div> : null}
        </div>
      </div>
    </section>
  );
}
