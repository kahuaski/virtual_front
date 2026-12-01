import Link from "next/link";
import { Suspense } from "react";
import { StateCard } from "@/components/molecules/state-card";
import { SignInForm } from "@/components/organisms/auth/sign-in-form";
import { AuthCardTemplate } from "@/components/templates/auth-card-template";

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
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-10 sm:px-6 sm:py-16">
      <AuthCardTemplate
        eyebrow="Panel administrativo"
        title="Ingresa al panel"
        description="Acceso exclusivo para administración. La sesión se restaura desde la cookie segura de la API."
        footer={
          <Link
            href="/"
            className="inline-block text-sm font-medium text-primary hover:text-primary-strong"
          >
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
              className="mt-8 shadow-none"
            />
          }
        >
          <SignInFormLoader searchParams={searchParams} />
        </Suspense>
      </AuthCardTemplate>
    </main>
  );
}
