"use client";

import { Badge } from "@/components/atoms/badge";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import { ShieldIcon } from "@/components/atoms/icons";
import { MetaItem } from "@/components/molecules/meta-item";
import { StatusBadge } from "@/components/molecules/status-badge";
import { useAuthStatus } from "@/hooks/auth/use-auth-status";
import { iconBoxStyles } from "@/lib/ui/variants";

export function AuthStatusCard() {
  const {
    status,
    user,
    permissions,
    canReadCatalog,
    busy,
    handleRefresh,
    handleSignOut,
  } = useAuthStatus();

  return (
    <Card as="section" padding="none" className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-primary-soft/25 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={iconBoxStyles({ tone: "primary", size: "sm" })}
          >
            <ShieldIcon className="h-4 w-4" />
          </span>
          <h2 className="font-display text-2xl text-foreground">
            Estado de sesión
          </h2>
        </div>
        <StatusBadge status={status} />
      </div>
      <div className="p-4 sm:p-6">
        {user ? (
          <dl className="mt-5 grid gap-4 rounded-ui border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetaItem label="Email" value={user.email} truncate />
            <MetaItem label="Rol" value={user.role} />
            <MetaItem
              label="Tenant"
              value={user.tenantId ?? "Global"}
              truncate
            />
            <MetaItem label="Permisos activos" value={permissions.length} />
          </dl>
        ) : (
          <div className="mt-5">
            <p className="text-sm leading-6 text-muted">
              El provider ya está montado. Ingresa para cargar tu usuario y tus
              permisos activos.
            </p>
            <ButtonLink
              href="/sign-in"
              variant="primary"
              size="sm"
              className="mt-4"
            >
              Iniciar sesión
            </ButtonLink>
          </div>
        )}

        <div className="mt-5">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">
            Permisos
          </p>
          {permissions.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {permissions.map((permission) => (
                <Badge
                  key={permission}
                  variant="primary"
                  className="bg-primary-soft font-medium"
                >
                  {permission}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">No hay permisos activos.</p>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRefresh}
            disabled={busy}
          >
            Verificar sesión
          </Button>
          {status === "authenticated" ? (
            <>
              <ButtonLink href="/dashboard" variant="primary" size="sm">
                Ir al dashboard
              </ButtonLink>
              {canReadCatalog ? (
                <ButtonLink href="/catalog" variant="secondary" size="sm">
                  Ir al catálogo
                </ButtonLink>
              ) : null}
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                disabled={busy}
              >
                Cerrar sesión
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
