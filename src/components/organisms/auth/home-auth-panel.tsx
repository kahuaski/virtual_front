"use client";

import { Button } from "@/components/atoms/button";
import { StateCard } from "@/components/molecules/state-card";
import { SignInForm } from "@/components/organisms/auth/sign-in-form";
import { AuthCardTemplate } from "@/components/templates/auth-card-template";
import { useHomeAuthPanel } from "@/hooks/auth/use-home-auth-panel";
import { BRAND } from "@/lib/branding";

export function HomeAuthPanel() {
  const {
    status,
    isAdminSession,
    isRestrictedRole,
    signingOut,
    handleSignOut,
  } = useHomeAuthPanel();

  if (status === "loading" || isAdminSession) {
    return (
      <StateCard
        tone="primary"
        message={isAdminSession ? "Redirigiendo al panel…" : "Cargando sesión…"}
        role="status"
        className="w-full max-w-md"
      />
    );
  }

  if (isRestrictedRole) {
    return (
      <StateCard
        tone="danger"
        title="Acceso restringido"
        titleAs="h1"
        message="Este panel es exclusivo para administración. Tu cuenta no tiene acceso a esta aplicación."
        role="alert"
        className="w-full max-w-md"
      >
        <Button
          variant="outline"
          size="sm"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          {signingOut ? "Cerrando sesión…" : "Cerrar sesión"}
        </Button>
      </StateCard>
    );
  }

  return (
    <AuthCardTemplate
      eyebrow="Panel administrativo"
      title={`Ingresa a ${BRAND.name}`}
      titleAs="h1"
      description={`Usa tus credenciales administrativas de ${BRAND.name} para continuar.`}
    >
      <SignInForm />
    </AuthCardTemplate>
  );
}
