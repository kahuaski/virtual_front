import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  useAutoDismiss,
  useGlobalAlerts,
} from "@/hooks/feedback/use-global-alerts";
import { useGlobalLoading } from "@/hooks/feedback/use-global-loading";
import { useAlertStore } from "@/store/alert-store";
import { useLoadingStore } from "@/store/loading-store";

describe("hooks de feedback", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useAlertStore.getState().clear();
    useLoadingStore.setState({ count: 0 });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("useGlobalLoading refleja el contador del store", () => {
    const { result } = renderHook(() => useGlobalLoading());
    expect(result.current).toBe(false);

    act(() => {
      useLoadingStore.getState().start();
    });
    expect(result.current).toBe(true);

    act(() => {
      useLoadingStore.getState().end();
    });
    expect(result.current).toBe(false);
  });

  it("useGlobalAlerts y useAutoDismiss cierran alertas tras el timeout", () => {
    const onDismiss = vi.fn();
    renderHook(() => useAutoDismiss("a1", onDismiss, 1000));

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onDismiss).toHaveBeenCalledWith("a1");

    const { result } = renderHook(() => useGlobalAlerts());
    act(() => {
      useAlertStore.getState().show({ variant: "info", message: "Hola" });
    });
    expect(result.current.alerts).toHaveLength(1);
  });
});
