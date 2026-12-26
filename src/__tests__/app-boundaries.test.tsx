import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DashboardErrorBoundary from "@/app/(app)/error";
import NotFoundPage from "@/app/not-found";
import { BRAND } from "@/lib/branding";

describe("Next.js error y not-found boundaries", () => {
  it("DashboardErrorBoundary muestra mensaje amigable y dispara reset", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const reset = vi.fn();
    const sampleError = Object.assign(new Error("Fallo de prueba"), {
      digest: "DIGEST-123",
    });

    render(<DashboardErrorBoundary error={sampleError} reset={reset} />);

    expect(
      screen.getByText("No pudimos mostrar esta sección"),
    ).toBeInTheDocument();
    expect(screen.getByText("Referencia: DIGEST-123")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Reintentar vista/i }));
    expect(reset).toHaveBeenCalledTimes(1);
    errorSpy.mockRestore();
  });

  it("NotFoundPage usa la marca unificada y ofrece enlaces de regreso", () => {
    render(<NotFoundPage />);

    expect(screen.getByText(BRAND.name)).toBeInTheDocument();
    expect(screen.getByText("Página no encontrada")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Volver a Visión General/i }),
    ).toHaveAttribute("href", "/dashboard");
  });
});
