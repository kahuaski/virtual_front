import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AlertItem } from "@/components/molecules/alert-item";
import { FormField } from "@/components/molecules/form-field";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import { StatusBadge } from "@/components/molecules/status-badge";

describe("componentes mudos (molecules)", () => {
  it("FormField enlaza label, input y error accesible", () => {
    render(
      <FormField
        id="email"
        label="Email"
        type="email"
        error="Introduce un email válido"
      />,
    );

    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "email-error");
    expect(screen.getByText("Introduce un email válido")).toHaveAttribute(
      "id",
      "email-error",
    );
  });

  it("StatusBadge renderiza la etiqueta correcta según AuthStatus", () => {
    const { rerender } = render(<StatusBadge status="authenticated" />);
    expect(screen.getByText("Autenticado")).toBeInTheDocument();

    rerender(<StatusBadge status="loading" />);
    expect(screen.getByText("Cargando sesión…")).toBeInTheDocument();

    rerender(<StatusBadge status="unauthenticated" />);
    expect(screen.getByText("Sin sesión")).toBeInTheDocument();
  });

  it("Pagination deshabilita límites y dispara callbacks", async () => {
    const user = userEvent.setup();
    const onPrevious = vi.fn();
    const onNext = vi.fn();

    render(
      <Pagination
        page={1}
        totalPages={3}
        onPrevious={onPrevious}
        onNext={onNext}
      />,
    );

    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();
  });

  it("AlertItem renderiza detalles y permite cerrar", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    render(
      <AlertItem
        alert={{
          id: "alert-1",
          key: "k1",
          variant: "error",
          title: "Error 400",
          message: "Datos inválidos",
          details: ["Email requerido"],
        }}
        onDismiss={onDismiss}
      />,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Email requerido")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cerrar alerta" }));
    expect(onDismiss).toHaveBeenCalledWith("alert-1");
  });

  it("StateCard muestra título y mensaje con rol accesible", () => {
    render(
      <StateCard
        tone="danger"
        title="Acceso no disponible"
        message="Permiso requerido"
        role="alert"
      />,
    );

    expect(screen.getByText("Acceso no disponible")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Permiso requerido");
  });
});
