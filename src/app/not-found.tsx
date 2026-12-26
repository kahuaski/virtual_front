import { Badge } from "@/components/atoms/badge";
import { BrandMark } from "@/components/atoms/brand-mark";
import { ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import { ArrowLeftIcon } from "@/components/atoms/icons";
import { BRAND } from "@/lib/branding";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4 sm:p-6">
      <Card padding="lg" className="w-full max-w-lg space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <span className="font-display text-xl text-foreground">
              {BRAND.name}
            </span>
          </div>
          <Badge variant="neutral" size="sm">
            404
          </Badge>
        </div>

        <div>
          <h1 className="font-display text-3xl text-foreground">
            Página no encontrada
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            La ruta solicitada no existe o fue movida dentro del panel
            administrativo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <ButtonLink href="/dashboard" variant="primary" size="sm">
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Volver a Visión General
          </ButtonLink>
          <ButtonLink href="/" variant="outline" size="sm">
            Ir al acceso
          </ButtonLink>
        </div>
      </Card>
    </main>
  );
}
