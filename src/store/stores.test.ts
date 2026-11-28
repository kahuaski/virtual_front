import { beforeEach, describe, expect, it } from "vitest";
import { useAlertStore } from "@/store/alert-store";
import { useLoadingStore } from "@/store/loading-store";

describe("Zustand UI stores", () => {
  beforeEach(() => {
    useAlertStore.getState().clear();
    useLoadingStore.setState({ count: 0 });
  });

  it("incrementa y decrementa loadingStore sin bajar de 0", () => {
    useLoadingStore.getState().start();
    useLoadingStore.getState().start();
    expect(useLoadingStore.getState().count).toBe(2);

    useLoadingStore.getState().end();
    useLoadingStore.getState().end();
    useLoadingStore.getState().end();
    expect(useLoadingStore.getState().count).toBe(0);
  });

  it("deduplica alertas por clave y mantiene máximo 3", () => {
    const store = useAlertStore.getState();

    store.show({ variant: "error", title: "Error", message: "Repetido" });
    store.show({ variant: "error", title: "Error", message: "Repetido" });
    expect(useAlertStore.getState().alerts).toHaveLength(1);

    store.show({ variant: "info", message: "Dos" });
    store.show({ variant: "success", message: "Tres" });
    store.show({ variant: "info", message: "Cuatro" });

    const messages = useAlertStore
      .getState()
      .alerts.map((alert) => alert.message);
    expect(messages).toEqual(["Dos", "Tres", "Cuatro"]);
  });

  it("permite cerrar una alerta por id", () => {
    const id = useAlertStore
      .getState()
      .show({ variant: "info", message: "Temporal" });

    useAlertStore.getState().dismiss(id);
    expect(useAlertStore.getState().alerts).toHaveLength(0);
  });
});
