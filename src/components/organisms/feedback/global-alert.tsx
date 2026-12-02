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
      className="fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[60] flex flex-col gap-3 sm:inset-x-auto sm:top-4 sm:right-4 sm:w-full sm:max-w-sm"
      aria-live="polite"
    >
      {alerts.map((alert) => (
        <TimedAlertItem key={alert.id} alert={alert} onDismiss={dismiss} />
      ))}
    </div>
  );
}
