import { Card, type CardTone } from "@/components/atoms/card";
import type { AlertVariant, UiAlert } from "@/store/alert-store";

const variantTones: Record<AlertVariant, CardTone> = {
  error: "danger",
  success: "success",
  info: "primary",
};

const variantTextClasses: Record<AlertVariant, string> = {
  error: "text-danger",
  success: "text-success",
  info: "text-primary-strong",
};

export interface AlertItemProps {
  alert: UiAlert;
  onDismiss: (id: string) => void;
}

export function AlertItem({ alert, onDismiss }: AlertItemProps) {
  return (
    <Card
      role={alert.variant === "error" ? "alert" : "status"}
      tone={variantTones[alert.variant]}
      padding="sm"
      className={variantTextClasses[alert.variant]}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold">
            {alert.title ?? (alert.variant === "error" ? "Error" : "Aviso")}
          </p>
          <p className="mt-1 text-sm text-foreground">{alert.message}</p>
          {alert.details && alert.details.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-foreground">
              {alert.details.map((detail, index) => (
                <li key={`${alert.id}-${index}`}>{detail}</li>
              ))}
            </ul>
          ) : null}
        </div>
        <button
          type="button"
          className="text-xs font-semibold tracking-wide uppercase opacity-70 hover:opacity-100"
          onClick={() => onDismiss(alert.id)}
          aria-label="Cerrar alerta"
        >
          Cerrar
        </button>
      </div>
    </Card>
  );
}
