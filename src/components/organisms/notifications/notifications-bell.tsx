"use client";

import Link from "next/link";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import {
  BellIcon,
  CheckCircleIcon,
  RefreshIcon,
  XIcon,
} from "@/components/atoms/icons";
import {
  notificationTypeLabels,
  useNotifications,
} from "@/hooks/notifications/use-notifications";
import { resolveNotificationHref } from "@/lib/notifications/notification-route";
import { cn } from "@/lib/ui/cn";
import type { BadgeVariant } from "@/lib/ui/variants";
import type { NotificationType } from "@/types/api";

const typeBadgeVariant: Record<NotificationType, BadgeVariant> = {
  ORDER_CREATED: "primary",
  ORDER_STATUS_CHANGED: "neutral",
  PAYMENT_APPROVED: "success",
  TRANSFER_EVIDENCE_RECEIVED: "accent",
  SALE_NOTE_ISSUED: "success",
  INVENTORY_LOW_STOCK: "danger",
  OFFER_QUOTA_LOW: "accent",
  OFFER_ENDED: "neutral",
  PROMOTION_SUGGESTION: "primary",
};

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  return new Intl.DateTimeFormat("es-EC", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function NotificationsBell() {
  const {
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
  } = useNotifications();

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="icon"
        onClick={toggleOpen}
        aria-label={
          unreadCount > 0
            ? `Notificaciones (${unreadCount} sin leer)`
            : "Notificaciones"
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        className="relative"
      >
        <BellIcon className="h-4 w-4" />
        {unreadCount > 0 ? (
          <span className="absolute -top-1.5 -right-1.5 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground tabular-nums">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </Button>

      {open ? (
        <>
          <button
            type="button"
            aria-label="Cerrar panel de notificaciones"
            onClick={close}
            className="fixed inset-0 z-40 cursor-default bg-transparent"
          />

          <div
            role="dialog"
            aria-label="Centro de notificaciones"
            className="fixed inset-x-3 top-18 z-50 flex max-h-[75dvh] flex-col overflow-hidden rounded-ui border border-line bg-surface shadow-low sm:absolute sm:inset-x-auto sm:top-11 sm:right-0 sm:w-96"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-foreground">
                    Notificaciones
                  </p>
                  <span
                    title={
                      streamConnected
                        ? "SSE conectado en tiempo real"
                        : "Modo consulta"
                    }
                    className={cn(
                      "inline-flex items-center gap-1 rounded-ui border px-1.5 py-0.5 text-[10px] font-semibold",
                      streamConnected
                        ? "border-success/40 text-success"
                        : "border-line text-muted",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        streamConnected ? "bg-success" : "bg-muted",
                      )}
                    />
                    {streamConnected ? "En vivo" : "Sync"}
                  </span>
                </div>
                <p className="text-[11px] text-muted tabular-nums">
                  {unreadCount} sin leer
                </p>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={refresh}
                  disabled={loading}
                  aria-label="Recargar notificaciones"
                >
                  <RefreshIcon className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={close}
                  aria-label="Cerrar notificaciones"
                >
                  <XIcon className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-b border-line bg-primary-soft/20 px-4 py-2">
              <div className="flex items-center gap-1.5">
                <Button
                  variant={!unreadOnly ? "primary" : "ghost"}
                  size="sm"
                  onClick={() => setUnreadOnly(false)}
                >
                  Todas
                </Button>
                <Button
                  variant={unreadOnly ? "primary" : "ghost"}
                  size="sm"
                  onClick={() => setUnreadOnly(true)}
                >
                  No leídas
                </Button>
              </div>

              <Button
                variant="ghost"
                size="sm"
                disabled={unreadCount === 0 || markingAll}
                onClick={handleMarkAllRead}
              >
                <CheckCircleIcon className="h-3.5 w-3.5" />
                Marcar todo
              </Button>
            </div>

            <div className="flex-1 divide-y divide-line overflow-y-auto overscroll-contain">
              {items.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-xs font-medium text-muted">
                    {unreadOnly
                      ? "No tienes alertas sin leer."
                      : "Aún no hay notificaciones registradas."}
                  </p>
                </div>
              ) : (
                items.map((item) => {
                  const isUnread = !item.readAt;
                  const targetHref = resolveNotificationHref(item);
                  const rowClassName = cn(
                    "flex w-full flex-col gap-1.5 px-4 py-3 text-left transition-colors duration-150 hover:bg-primary-soft/25",
                    isUnread && "bg-primary-soft/15",
                  );

                  const content = (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant={typeBadgeVariant[item.type] ?? "neutral"}
                          size="sm"
                        >
                          {notificationTypeLabels[item.type] ?? item.type}
                        </Badge>
                        <span className="text-[11px] text-muted tabular-nums">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-foreground">
                          {item.title}
                        </p>
                        {isUnread ? (
                          <span
                            aria-label="No leída"
                            className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary"
                          />
                        ) : null}
                      </div>
                      <p className="text-xs leading-5 text-muted">
                        {item.body}
                      </p>
                    </>
                  );

                  if (targetHref) {
                    return (
                      <Link
                        key={item.id}
                        href={targetHref}
                        onClick={() => {
                          void handleMarkRead(item);
                          close();
                        }}
                        className={rowClassName}
                      >
                        {content}
                      </Link>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleMarkRead(item)}
                      className={rowClassName}
                    >
                      {content}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
