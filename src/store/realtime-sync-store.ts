import { create } from "zustand";
import type { RealtimeSyncEvent, RealtimeSyncResource } from "@/types/api";

export type RealtimeSyncVersions = Record<RealtimeSyncResource, number>;

export interface RealtimeSyncState {
  versions: RealtimeSyncVersions;
  lastEvent: RealtimeSyncEvent | null;
  publishSync: (event: RealtimeSyncEvent) => void;
  reset: () => void;
}

const initialVersions: RealtimeSyncVersions = {
  orders: 0,
  products: 0,
  payments: 0,
  reports: 0,
};

const VALID_RESOURCES = new Set<RealtimeSyncResource>([
  "orders",
  "products",
  "payments",
  "reports",
]);

export const useRealtimeSyncStore = create<RealtimeSyncState>((set) => ({
  versions: { ...initialVersions },
  lastEvent: null,

  publishSync: (event) => {
    const uniqueResources = Array.from(
      new Set(
        (event.resources ?? []).filter(
          (resource): resource is RealtimeSyncResource =>
            VALID_RESOURCES.has(resource),
        ),
      ),
    );

    if (uniqueResources.length === 0) {
      return;
    }

    set((state) => {
      const nextVersions: RealtimeSyncVersions = { ...state.versions };
      for (const resource of uniqueResources) {
        nextVersions[resource] = (nextVersions[resource] ?? 0) + 1;
      }

      return {
        versions: nextVersions,
        lastEvent: event,
      };
    });
  },

  reset: () =>
    set({
      versions: { ...initialVersions },
      lastEvent: null,
    }),
}));

export function useRealtimeResourceVersion(
  resource: RealtimeSyncResource,
): number {
  return useRealtimeSyncStore((state) => state.versions[resource]);
}
