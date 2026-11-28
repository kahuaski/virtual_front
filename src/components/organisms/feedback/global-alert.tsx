"use client";

import { AlertItem } from "@/components/molecules/alert-item";
import {
  useAutoDismiss,
  useGlobalAlerts,
} from "@/hooks/feedback/use-global-alerts";
import type { UiAlert } from "@/store/alert-store";

function TimedAlertItem({
  alert,
  onDismiss,
}: {
  alert: UiAlert;
  onDismiss: (id: string) => void;
}) {
  useAutoDismiss(alert.id, onDismiss);

  return <AlertItem alert={alert} onDismiss={onDismiss} />;
}

export function GlobalAlert() {
  const { alerts, dismiss } = useGlobalAlerts();

  if (alerts.length === 0) {
    return null;
  }

  return (
    <div
      className="fixed top-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-3"
      aria-live="polite"
    >
      {alerts.map((alert) => (
        <TimedAlertItem key={alert.id} alert={alert} onDismiss={dismiss} />
      ))}
    </div>
  );
}
