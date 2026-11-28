"use client";

import { StateCard } from "@/components/molecules/state-card";
import { AuthStatusCard } from "@/components/organisms/auth/auth-status-card";
import { SignInForm } from "@/components/organisms/auth/sign-in-form";
import { AuthCardTemplate } from "@/components/templates/auth-card-template";
import { useAuth } from "@/hooks/auth/use-auth";

export function HomeAuthPanel() {
  const { status } = useAuth();

  if (status === "loading") {
    return (
      <StateCard
        tone="primary"
        message="Cargando sesión…"
        role="status"
        className="w-full max-w-md"
      />
    );
  }

  if (status === "unauthenticated") {
    return (
      <AuthCardTemplate
        eyebrow="Acceso público"
        title="Ingresa para continuar"
        titleAs="h1"
        description="Usa tu email y contraseña de Llmatiba para acceder a tu panel."
      >
        <SignInForm />
      </AuthCardTemplate>
    );
  }

  return <AuthStatusCard />;
}
