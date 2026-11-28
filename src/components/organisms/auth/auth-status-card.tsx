"use client";

import { Badge } from "@/components/atoms/badge";
import { Button, ButtonLink } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import { MetaItem } from "@/components/molecules/meta-item";
import { StatusBadge } from "@/components/molecules/status-badge";
import { useAuthStatus } from "@/hooks/auth/use-auth-status";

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
    <Card as="section" padding="md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl">Estado de sesión</h2>
        <StatusBadge status={status} />
      </div>

      {user ? (
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <MetaItem label="Email" value={user.email} />
          <MetaItem label="Rol" value={user.role} />
          <MetaItem label="Tenant" value={user.tenantId ?? "Global"} />
          <MetaItem label="Permisos activos" value={permissions.length} />
        </dl>
      ) : (
        <div className="mt-6">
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

      <div className="mt-6">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">
          Permisos
        </p>
        {permissions.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {permissions.map((permission) => (
              <Badge key={permission} variant="primary" className="font-medium">
                {permission}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted">No hay permisos activos.</p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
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
    </Card>
  );
}
