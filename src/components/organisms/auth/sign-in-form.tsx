"use client";

import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import { FormField } from "@/components/molecules/form-field";
import { useSignInForm } from "@/hooks/auth/use-sign-in-form";

interface SignInFormProps {
  next?: string;
}

export function SignInForm({ next }: SignInFormProps) {
  const { register, errors, isSubmitting, isCheckingSession, onSubmit } =
    useSignInForm(next);

  return (
    <div>
      {isCheckingSession ? (
        <p className="mb-4 text-sm font-medium text-primary-strong">
          Verificando sesión existente…
        </p>
      ) : null}

      <Card
        tone="primary"
        padding="none"
        className="mt-5 p-4 shadow-none sm:mt-6 sm:p-5"
      >
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <FormField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />

          <FormField
            id="password"
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />

          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={isSubmitting || isCheckingSession}
          >
            {isSubmitting ? "Ingresando…" : "Ingresar"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
