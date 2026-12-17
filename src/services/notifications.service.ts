import {
  getApiBaseUrl,
  getHttpAccessToken,
  http,
  refreshHttpAccessToken,
} from "@/lib/http/client";
import type {
  ListNotificationsParams,
  MarkAllNotificationsReadResponse,
  NotificationItem,
  PaginatedNotifications,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export interface NotificationStreamHandlers {
  tenantId?: string;
  signal: AbortSignal;
  onNotification: (notification: NotificationItem) => void;
  onStatusChange?: (connected: boolean) => void;
}

export function parseSseEvents(chunk: string): {
  events: string[];
  rest: string;
} {
  const normalized = chunk.replace(/\r\n/g, "\n");
  const blocks = normalized.split("\n\n");
  const rest = blocks.pop() ?? "";
  const events: string[] = [];

  for (const block of blocks) {
    const lines = block.split("\n");
    const eventLine = lines.find((line) => line.startsWith("event:"));
    const eventName = eventLine ? eventLine.slice(6).trim() : "";

    if (eventName === "ping") {
      continue;
    }

    const dataLines = lines
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart());

    if (dataLines.length > 0) {
      events.push(dataLines.join("\n"));
    }
  }

  return { events, rest };
}

export const notificationsService = {
  list(
    params: ListNotificationsParams = {},
    signal?: AbortSignal,
  ): Promise<PaginatedNotifications> {
    return http.get<PaginatedNotifications>("/notifications", {
      params,
      headers: tenantHeaders(params.tenantId),
      signal,
    });
  },

  markRead(id: string): Promise<NotificationItem> {
    return http.patch<NotificationItem>(
      `/notifications/${encodeURIComponent(id)}/read`,
    );
  },

  markAllRead(tenantId?: string): Promise<MarkAllNotificationsReadResponse> {
    return http.patch<MarkAllNotificationsReadResponse>(
      "/notifications/read-all",
      {
        params: tenantId ? { tenantId } : undefined,
        headers: tenantHeaders(tenantId),
      },
    );
  },

  async connectStream({
    tenantId,
    signal,
    onNotification,
    onStatusChange,
  }: NotificationStreamHandlers): Promise<void> {
    if (typeof fetch === "undefined") {
      onStatusChange?.(false);
      return;
    }

    let token = getHttpAccessToken();
    if (!token) {
      token = await refreshHttpAccessToken();
    }
    if (!token || signal.aborted) {
      onStatusChange?.(false);
      return;
    }

    const url = new URL(`${getApiBaseUrl()}/notifications/stream`);
    if (tenantId?.trim()) {
      url.searchParams.set("tenantId", tenantId.trim());
    }

    const openWithToken = (accessToken: string) => {
      const headers = new Headers({
        Accept: "text/event-stream",
        Authorization: `Bearer ${accessToken}`,
      });
      if (tenantId?.trim()) {
        headers.set("x-tenant-id", tenantId.trim());
      }

      return fetch(url.toString(), {
        method: "GET",
        headers,
        credentials: "include",
        cache: "no-store",
        signal,
      });
    };

    let response = await openWithToken(token);

    if (response.status === 401 && !signal.aborted) {
      const refreshed = await refreshHttpAccessToken();
      if (refreshed && !signal.aborted) {
        response = await openWithToken(refreshed);
      }
    }

    if (!response.ok || !response.body) {
      onStatusChange?.(false);
      return;
    }

    onStatusChange?.(true);

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    try {
      while (!signal.aborted) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const { events, rest } = parseSseEvents(buffer);
        buffer = rest;

        for (const payload of events) {
          if (!payload || payload === "ping") {
            continue;
          }

          try {
            const parsed = JSON.parse(payload) as NotificationItem;
            if (parsed && typeof parsed.id === "string") {
              onNotification(parsed);
            }
          } catch {
            // Ignore heartbeat or non-JSON keepalive frames
          }
        }
      }
    } finally {
      onStatusChange?.(false);
      reader.releaseLock();
    }
  },
};
