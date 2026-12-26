import { create } from "zustand";

const STORAGE_KEY = "merkec:selectedTenantId";

function readInitialTenantId(): string {
  if (typeof window === "undefined") {
    return "";
  }
  try {
    return window.sessionStorage.getItem(STORAGE_KEY)?.trim() ?? "";
  } catch {
    return "";
  }
}

function persistTenantId(tenantId: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    if (tenantId) {
      window.sessionStorage.setItem(STORAGE_KEY, tenantId);
    } else {
      window.sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage unavailable (private browsing / restricted context)
  }
}

export interface TenantContextStoreState {
  selectedTenantId: string;
  setSelectedTenantId: (tenantId: string) => void;
  reset: () => void;
}

export const useTenantContextStore = create<TenantContextStoreState>((set) => ({
  selectedTenantId: readInitialTenantId(),
  setSelectedTenantId: (tenantId) => {
    const normalized = tenantId.trim();
    persistTenantId(normalized);
    set({ selectedTenantId: normalized });
  },
  reset: () => {
    persistTenantId("");
    set({ selectedTenantId: "" });
  },
}));
