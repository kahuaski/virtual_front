import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GlobalAlert } from "@/components/organisms/feedback/global-alert";
import { GlobalLoader } from "@/components/organisms/feedback/global-loader";
import { showGlobalError, showGlobalValidationAlert } from "@/lib/ui/alerts";
import { useLoadingStore } from "@/store/loading-store";

afterEach(() => {
  vi.useRealTimers();
});

describe("GlobalLoader", () => {
  it("aparece y desaparece con el contador de peticiones", async () => {
    act(() => {
      useLoadingStore.getState().start();
      useLoadingStore.getState().start();
    });
    render(<GlobalLoader />);

    expect(screen.getByRole("status")).toHaveTextContent(/cargando/i);

    act(() => {
      useLoadingStore.getState().end();
    });
    expect(screen.getByRole("status")).toBeInTheDocument();

    act(() => {
      useLoadingStore.getState().end();
    });
    await waitFor(() => {
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });
});

describe("GlobalAlert", () => {
  it("muestra errores y permite cerrarlos", () => {
    act(() => {
      showGlobalError(new Error("falló la carga"));
    });
    render(<GlobalAlert />);

    expect(screen.getByRole("alert")).toHaveTextContent("falló la carga");

    fireEvent.click(screen.getByRole("button", { name: "Cerrar alerta" }));
    expect(screen.queryByText("falló la carga")).not.toBeInTheDocument();
  });

  it("evita alertas de validación duplicadas", () => {
    act(() => {
      showGlobalValidationAlert(["Email inválido"]);
      showGlobalValidationAlert(["Email inválido"]);
    });
    render(<GlobalAlert />);

    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(screen.getByText("Email inválido")).toBeInTheDocument();
  });

  it("retira automáticamente la alerta después de siete segundos", () => {
    vi.useFakeTimers();
    act(() => {
      showGlobalError(new Error("temporal"));
    });
    render(<GlobalAlert />);

    expect(screen.getByText("temporal")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(7000);
    });

    expect(screen.queryByText("temporal")).not.toBeInTheDocument();
  });
});
