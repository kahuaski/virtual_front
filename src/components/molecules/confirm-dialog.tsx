"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/atoms/button";
import { AlertTriangleIcon, XIcon } from "@/components/atoms/icons";
import { iconBoxStyles } from "@/lib/ui/variants";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  tone = "danger",
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const cancelEl = panelRef.current?.querySelector<HTMLButtonElement>(
      "[data-confirm-cancel]",
    );
    cancelEl?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onCancel, open]);

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/55 p-4 backdrop-blur-[1px]"
    >
      <button
        type="button"
        aria-label="Cerrar diálogo de confirmación"
        disabled={busy}
        onClick={onCancel}
        className="fixed inset-0 cursor-default"
      />

      <div
        ref={panelRef}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-ui border border-line bg-surface p-5 shadow-low"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className={iconBoxStyles({
                tone: tone === "danger" ? "danger" : "primary",
                size: "sm",
              })}
            >
              <AlertTriangleIcon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="confirm-dialog-title"
                className="font-display text-lg font-bold text-foreground"
              >
                {title}
              </h2>
              <p
                id="confirm-dialog-description"
                className="mt-1.5 text-xs leading-5 text-muted"
              >
                {description}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={busy}
            onClick={onCancel}
            aria-label="Cerrar"
          >
            <XIcon className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-line pt-4">
          <Button
            data-confirm-cancel=""
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={tone === "danger" ? "outline" : "primary"}
            size="sm"
            disabled={busy}
            onClick={() => void onConfirm()}
            className={
              tone === "danger"
                ? "border-danger bg-danger text-white hover:border-danger hover:bg-danger/90 hover:text-white"
                : undefined
            }
          >
            {busy ? "Procesando…" : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
