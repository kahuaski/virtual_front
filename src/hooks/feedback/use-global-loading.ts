"use client";

import { useLoadingStore } from "@/store/loading-store";

export function useGlobalLoading(): boolean {
  return useLoadingStore((state) => state.count > 0);
}
