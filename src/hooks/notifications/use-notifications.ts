"use client";

import { useCallback, useContext, useEffect, useState } from "react";
import { reportUnexpectedError, showGlobalSuccess } from "@/lib/ui/alerts";
import { AuthContext } from "@/providers/auth-provider";
import { notificationsService } from "@/services/notifications.service";
import { useRealtimeSyncStore } from "@/store/realtime-sync-store";
import type { NotificationItem, NotificationType } from "@/types/api";

export const notificationTypeLabels: Record<NotificationType, string> = {
  ORDER_CREATED: "Nueva orden",
  ORDER_STATUS_CHANGED: "Estado de orden",
  PAYMENT_APPROVED: "Pago aprobado",
  TRANSFER_EVIDENCE_RECEIVED: "Evidencia bancaria",
  SALE_NOTE_ISSUED: "Nota de venta",
  INVENTORY_LOW_STOCK: "Stock bajo",
  OFFER_QUOTA_LOW: "Cupo oferta bajo",
  OFFER_ENDED: "Oferta finalizada",
  PROMOTION_SUGGESTION: "Sugerencia comercial",
};

export function useNotifications() {
  const auth = useContext(AuthContext);
  const isAuthenticated = auth?.status === "authenticated";

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [streamConnected, setStreamConnected] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const controller = new AbortController();

    notificationsService
      .list(
        { page: 1, limit: 20, unreadOnly: unreadOnly || undefined },
        controller.signal,
      )
      .then((response) => {
        if (!controller.signal.aborted && response) {
          setItems(response.items);
          setUnreadCount(response.unreadCount);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [isAuthenticated, reloadKey, unreadOnly]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    const controller = new AbortController();
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let retryDelayMs = 3_000;
    let hadConnectedOnce = false;

    const connect = () => {
      if (controller.signal.aborted) {
        return;
      }

      notificationsService
        .connectStream({
          signal: controller.signal,
          onStatusChange: (connected) => {
            if (controller.signal.aborted) {
              return;
            }
            setStreamConnected(connected);
            if (connected) {
              retryDelayMs = 3_000;
              if (hadConnectedOnce) {
                setReloadKey((current) => current + 1);
              }
              hadConnectedOnce = true;
            }
          },
          onSync: (syncEvent) => {
            if (controller.signal.aborted) {
              return;
            }
            useRealtimeSyncStore.getState().publishSync(syncEvent);
          },
          onNotification: (incoming) => {
            if (controller.signal.aborted) {
              return;
            }

            setItems((prev) => {
              if (prev.some((item) => item.id === incoming.id)) {
                return prev;
              }
              return [incoming, ...prev].slice(0, 30);
            });
            setUnreadCount((count) => count + (incoming.readAt ? 0 : 1));
            showGlobalSuccess(incoming.body, incoming.title);
          },
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setStreamConnected(false);
          }
        })
        .finally(() => {
          if (controller.signal.aborted) {
            return;
          }
          setStreamConnected(false);
          const delay = retryDelayMs;
          retryDelayMs = Math.min(retryDelayMs * 2, 30_000);
          reconnectTimer = setTimeout(connect, delay);
        });
    };

    connect();

    return () => {
      controller.abort();
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const toggleOpen = useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    setReloadKey((current) => current + 1);
  }, []);

  const handleMarkRead = useCallback(async (notification: NotificationItem) => {
    if (notification.readAt) {
      return;
    }

    try {
      const updated = await notificationsService.markRead(notification.id);
      setItems((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (caught) {
      reportUnexpectedError(caught);
    }
  }, []);

  const handleMarkAllRead = useCallback(async () => {
    if (unreadCount === 0) {
      return;
    }

    setMarkingAll(true);
    try {
      await notificationsService.markAllRead();
      const nowIso = new Date().toISOString();
      setItems((prev) =>
        prev.map((item) => (item.readAt ? item : { ...item, readAt: nowIso })),
      );
      setUnreadCount(0);
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setMarkingAll(false);
    }
  }, [unreadCount]);

  return {
    isAuthenticated,
    open,
    toggleOpen,
    close,
    items,
    unreadCount,
    loading,
    unreadOnly,
    setUnreadOnly,
    streamConnected,
    markingAll,
    refresh,
    handleMarkRead,
    handleMarkAllRead,
  };
}
