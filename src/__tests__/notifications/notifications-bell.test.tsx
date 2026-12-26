import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationsBell } from "@/components/organisms/notifications/notifications-bell";
import { AuthContext } from "@/providers/auth-provider";
import {
  notificationsService,
  parseSseEvents,
  parseSseFrames,
} from "@/services/notifications.service";
import { useRealtimeSyncStore } from "@/store/realtime-sync-store";
import type { NotificationItem } from "@/types/api";

vi.mock("@/services/notifications.service", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/services/notifications.service")>();
  return {
    ...actual,
    notificationsService: {
      list: vi.fn(),
      markRead: vi.fn(),
      markAllRead: vi.fn(),
      connectStream: vi.fn(),
    },
  };
});

const sampleNotification: NotificationItem = {
  id: "n-1",
  tenantId: "t1",
  userId: null,
  type: "INVENTORY_LOW_STOCK",
  title: "Stock bajo en Camiseta",
  body: "Quedan 2 unidades disponibles.",
  metadata: null,
  readAt: null,
  createdAt: "2026-12-01T15:00:00.000Z",
};

const authContextValue = {
  status: "authenticated" as const,
  user: {
    id: "u1",
    email: "admin@llmatiba.com",
    role: "TENANT_ADMIN" as const,
    tenantId: "t1",
    createdAt: "",
    updatedAt: "",
    permissions: [],
  },
  permissions: [],
  signIn: vi.fn(),
  signOut: vi.fn(),
  refreshSession: vi.fn(),
  hasPermission: vi.fn(() => true),
};

describe("NotificationsBell y parseSseEvents", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useRealtimeSyncStore.getState().reset();

    vi.mocked(notificationsService.list).mockResolvedValue({
      items: [sampleNotification],
      total: 1,
      unreadCount: 1,
      page: 1,
      limit: 20,
    });
    vi.mocked(notificationsService.connectStream).mockResolvedValue();
  });

  it("parsea correctamente frames SSE completos, ignora heartbeats ping y conserva parciales", () => {
    const parsed = parseSseEvents(
      'event: ping\ndata: {"ts":"2026-12-03T00:00:00.000Z"}\n\nid: 1\ndata: {"id":"1"}\n\ndata: {"id":"2"}\n\ndata: {"incompleto',
    );
    expect(parsed.events).toEqual(['{"id":"1"}', '{"id":"2"}']);
    expect(parsed.rest).toBe('data: {"incompleto');
  });

  it("distingue frames event: sync de notificaciones estándar en parseSseFrames", () => {
    const parsed = parseSseFrames(
      'event: ping\ndata: {"ts":"2026-12-21T15:00:00.000Z"}\n\nevent: sync\ndata: {"tenantId":"t1","resources":["orders","payments"],"reason":"PAYMENT_APPROVED","ts":"2026-12-21T15:01:00.000Z"}\n\nid: n1\ndata: {"id":"n1"}\n\n',
    );
    expect(parsed.frames).toEqual([
      {
        event: "sync",
        data: '{"tenantId":"t1","resources":["orders","payments"],"reason":"PAYMENT_APPROVED","ts":"2026-12-21T15:01:00.000Z"}',
      },
      {
        event: "message",
        data: '{"id":"n1"}',
      },
    ]);
    expect(parsed.rest).toBe("");
  });

  it("muestra contador de no leídas, abre el centro y marca todas como leídas", async () => {
    const user = userEvent.setup();
    vi.mocked(notificationsService.markAllRead).mockResolvedValue({
      updated: 1,
    });

    render(
      <AuthContext.Provider value={authContextValue}>
        <NotificationsBell />
      </AuthContext.Provider>,
    );

    const bellButton = await screen.findByRole("button", {
      name: /Notificaciones \(1 sin leer\)/i,
    });
    await user.click(bellButton);

    expect(
      await screen.findByText("Stock bajo en Camiseta"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Stock bajo en Camiseta/i }),
    ).toHaveAttribute("href", "/inventory");

    await user.click(screen.getByRole("button", { name: /Marcar todo/i }));

    await waitFor(() => {
      expect(notificationsService.markAllRead).toHaveBeenCalled();
    });
  });
});
