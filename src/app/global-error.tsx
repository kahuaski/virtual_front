"use client";

import { useEffect } from "react";
import { BRAND } from "@/lib/branding";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GlobalError]", error);
  }, [error]);

  return (
    <html lang="es">
      <body className="flex min-h-screen items-center justify-center bg-[#f2f2f2] p-6 font-sans text-[#1f1f1f]">
        <main className="w-full max-w-lg rounded-md border border-[#d6d6d6] bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#d6d6d6] bg-white p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND.logoPath}
                alt={BRAND.name}
                className="h-full w-full object-contain"
              />
            </span>
            <span className="text-sm font-semibold text-[#555555]">
              {BRAND.name}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-[#1f1f1f]">
            Algo salió mal al cargar la aplicación
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#737373]">
            Se produjo un error crítico inesperado. Intenta recargar la sesión
            para continuar trabajando con normalidad.
          </p>
          {error.digest ? (
            <p className="mt-2 font-mono text-xs text-[#737373]">
              Código: {error.digest}
            </p>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-9 cursor-pointer items-center justify-center rounded-md bg-[#a1d94e] px-4 py-2 text-xs font-bold text-[#1f1f1f] transition-opacity hover:opacity-90"
            >
              Reintentar
            </button>
            <a
              href="/dashboard"
              className="inline-flex min-h-9 items-center justify-center rounded-md border border-[#d6d6d6] bg-white px-4 py-2 text-xs font-semibold text-[#1f1f1f] hover:bg-[#f2f2f2]"
            >
              Ir al inicio
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
