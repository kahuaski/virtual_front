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
  RealtimeSyncEvent,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export interface NotificationStreamHandlers {
  tenantId?: string;
  signal: AbortSignal;
  onNotification: (notification: NotificationItem) => void;
  onSync?: (event: RealtimeSyncEvent) => void;
  onStatusChange?: (connected: boolean) => void;
}

export interface ParsedSseFrame {
  event: string;
  data: string;
}

export function parseSseFrames(chunk: string): {
  frames: ParsedSseFrame[];
  rest: string;
} {
  const normalized = chunk.replace(/\r\n/g, "\n");
  const blocks = normalized.split("\n\n");
  const rest = blocks.pop() ?? "";
  const frames: ParsedSseFrame[] = [];

  for (const block of blocks) {
    const lines = block.split("\n");
    const eventLine = lines.find((line) => line.startsWith("event:"));
    const eventName = eventLine ? eventLine.slice(6).trim() : "message";

    if (eventName === "ping") {
      continue;
    }

    const dataLines = lines
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart());

    if (dataLines.length > 0) {
      frames.push({
        event: eventName || "message",
        data: dataLines.join("\n"),
      });
    }
  }

  return { frames, rest };
}

export function parseSseEvents(chunk: string): {
  events: string[];
  rest: string;
} {
  const { frames, rest } = parseSseFrames(chunk);
  return {
    events: frames
      .filter((frame) => frame.event !== "sync")
      .map((frame) => frame.data),
    rest,
  };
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
    onSync,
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

    const rawStreamUrl = `${getApiBaseUrl()}/notifications/stream`;
    const isAbsolute = /^https?:\/\//i.test(rawStreamUrl);
    const url = isAbsolute
      ? new URL(rawStreamUrl)
      : new URL(
          rawStreamUrl,
          typeof window !== "undefined" && window.location?.origin
            ? window.location.origin
            : "http://localhost",
        );
    if (tenantId?.trim()) {
      url.searchParams.set("tenantId", tenantId.trim());
    }
    const streamRequestUrl = isAbsolute
      ? url.toString()
      : `${url.pathname}${url.search}`;

    const openWithToken = (accessToken: string) => {
      const headers = new Headers({
        Accept: "text/event-stream",
        Authorization: `Bearer ${accessToken}`,
      });
      if (tenantId?.trim()) {
        headers.set("x-tenant-id", tenantId.trim());
      }

      return fetch(streamRequestUrl, {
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
        const { frames, rest } = parseSseFrames(buffer);
        buffer = rest;

        for (const frame of frames) {
          if (!frame.data || frame.data === "ping") {
            continue;
          }

          try {
            const parsed = JSON.parse(frame.data) as Record<string, unknown>;
            if (frame.event === "sync") {
              if (
                parsed &&
                typeof parsed.tenantId === "string" &&
                Array.isArray(parsed.resources)
              ) {
                onSync?.(parsed as unknown as RealtimeSyncEvent);
              }
              continue;
            }

            if (parsed && typeof parsed.id === "string") {
              onNotification(parsed as unknown as NotificationItem);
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
