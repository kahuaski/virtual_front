"use client";

import { useEffect } from "react";
import { useAlertStore } from "@/store/alert-store";

export const ALERT_TIMEOUT_MS = 7000;

export function useGlobalAlerts() {
  const alerts = useAlertStore((state) => state.alerts);
  const dismiss = useAlertStore((state) => state.dismiss);

  return { alerts, dismiss };
}

export function useAutoDismiss(
  id: string,
  onDismiss: (id: string) => void,
  timeoutMs = ALERT_TIMEOUT_MS,
) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(id), timeoutMs);

    return () => window.clearTimeout(timer);
  }, [id, onDismiss, timeoutMs]);
}
