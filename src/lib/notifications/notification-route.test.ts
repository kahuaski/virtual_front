import { describe, expect, it } from "vitest";
import { resolveNotificationHref } from "./notification-route";
import type { NotificationItem } from "@/types/api";

function makeNotification(
  overrides: Partial<NotificationItem>,
): NotificationItem {
  return {
    id: "n-1",
    tenantId: "t1",
    userId: null,
    type: "ORDER_CREATED",
    title: "Test",
    body: "Body",
    metadata: null,
    readAt: null,
    createdAt: "2026-12-25T10:00:00.000Z",
    ...overrides,
  };
}

describe("resolveNotificationHref", () => {
  it("resuelve rutas contextuales por tipo y metadata", () => {
    expect(
      resolveNotificationHref(makeNotification({ type: "ORDER_CREATED" })),
    ).toBe("/orders");
    expect(
      resolveNotificationHref(
        makeNotification({ type: "TRANSFER_EVIDENCE_RECEIVED" }),
      ),
    ).toBe("/payments");
    expect(
      resolveNotificationHref(makeNotification({ type: "SALE_NOTE_ISSUED" })),
    ).toBe("/sale-notes");
    expect(
      resolveNotificationHref(
        makeNotification({
          type: "INVENTORY_LOW_STOCK",
          metadata: { productId: "prod-9" },
        }),
      ),
    ).toBe("/catalog/prod-9");
    expect(
      resolveNotificationHref(
        makeNotification({ type: "INVENTORY_LOW_STOCK" }),
      ),
    ).toBe("/inventory");
    expect(
      resolveNotificationHref(
        makeNotification({
          type: "OFFER_QUOTA_LOW",
          metadata: { productId: "prod-9" },
        }),
      ),
    ).toBe("/catalog/prod-9?tab=offers");
    expect(
      resolveNotificationHref(
        makeNotification({ type: "PROMOTION_SUGGESTION" }),
      ),
    ).toBe("/reports");
  });
});
