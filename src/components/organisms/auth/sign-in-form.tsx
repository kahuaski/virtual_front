"use client";

import { Button } from "@/components/atoms/button";
import { ArrowRightIcon } from "@/components/atoms/icons";
import { FormField } from "@/components/molecules/form-field";
import { useSignInForm } from "@/hooks/auth/use-sign-in-form";
import { BRAND } from "@/lib/branding";

interface SignInFormProps {
  next?: string;
}

export function SignInForm({ next }: SignInFormProps) {
  const { register, errors, isSubmitting, isCheckingSession, onSubmit } =
    useSignInForm(next);

  return (
    <div className="mt-6">
      {isCheckingSession ? (
        <p className="mb-4 rounded-ui border border-primary-line bg-primary-soft/60 px-3 py-2 text-xs font-medium text-primary-strong">
          Verificando sesión existente…
        </p>
      ) : null}

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField
          id="email"
          label="Email"
          type="email"
          placeholder={BRAND.emailPlaceholder}
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          enterKeyHint="next"
          error={errors.email?.message}
          {...register("email")}
        />

        <FormField
          id="password"
          label="Contraseña"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          enterKeyHint="done"
          error={errors.password?.message}
          {...register("password")}
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          disabled={isSubmitting || isCheckingSession}
          className="mt-2"
        >
          <span>{isSubmitting ? "Ingresando…" : "Ingresar"}</span>
          {!isSubmitting ? <ArrowRightIcon className="h-4 w-4" /> : null}
        </Button>
      </form>
    </div>
  );
}
