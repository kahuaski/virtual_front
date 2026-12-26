import { beforeEach, describe, expect, it } from "vitest";
import { useTenantContextStore } from "./tenant-context-store";

describe("useTenantContextStore", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    useTenantContextStore.getState().reset();
  });

  it("guarda, normaliza y limpia el tenantId seleccionado en sessionStorage", () => {
    expect(useTenantContextStore.getState().selectedTenantId).toBe("");

    useTenantContextStore.getState().setSelectedTenantId("  tenant-42  ");
    expect(useTenantContextStore.getState().selectedTenantId).toBe("tenant-42");
    expect(window.sessionStorage.getItem("merkec:selectedTenantId")).toBe(
      "tenant-42",
    );

    useTenantContextStore.getState().reset();
    expect(useTenantContextStore.getState().selectedTenantId).toBe("");
    expect(window.sessionStorage.getItem("merkec:selectedTenantId")).toBeNull();
  });
});
