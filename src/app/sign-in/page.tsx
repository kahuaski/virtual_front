import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeftIcon } from "@/components/atoms/icons";
import { StateCard } from "@/components/molecules/state-card";
import { SignInForm } from "@/components/organisms/auth/sign-in-form";
import { AuthCardTemplate } from "@/components/templates/auth-card-template";
import { BRAND } from "@/lib/branding";

type SearchParams = Promise<{ next?: string | string[] }>;

async function SignInFormLoader({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;

  return <SignInForm next={next} />;
}

export default function SignInPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center bg-background px-4 py-6 sm:px-6 sm:py-12 lg:px-8">
      <AuthCardTemplate
        eyebrow="Panel administrativo"
        title={`Ingresa a ${BRAND.name}`}
        description={`Acceso exclusivo para administración de ${BRAND.name}. La sesión se restaura desde la cookie segura de la API.`}
        footer={
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-strong transition-colors duration-150 hover:text-foreground"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Volver al inicio
          </Link>
        }
      >
        <Suspense
          fallback={
            <StateCard
              tone="primary"
              padding="md"
              message="Preparando el formulario…"
              role="status"
              className="mt-6 shadow-none"
            />
          }
        >
          <SignInFormLoader searchParams={searchParams} />
        </Suspense>
      </AuthCardTemplate>
    </main>
  );
}
