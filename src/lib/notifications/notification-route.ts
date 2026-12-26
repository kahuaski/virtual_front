import type { NotificationItem } from "@/types/api";

function readMetaString(
  metadata: Record<string, unknown> | null | undefined,
  key: string,
): string | null {
  const value = metadata?.[key];
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

export function resolveNotificationHref(item: NotificationItem): string | null {
  const productId = readMetaString(item.metadata, "productId");

  switch (item.type) {
    case "ORDER_CREATED":
    case "ORDER_STATUS_CHANGED":
      return "/orders";
    case "PAYMENT_APPROVED":
    case "TRANSFER_EVIDENCE_RECEIVED":
      return "/payments";
    case "SALE_NOTE_ISSUED":
      return "/sale-notes";
    case "INVENTORY_LOW_STOCK":
      return productId ? `/catalog/${encodeURIComponent(productId)}` : "/inventory";
    case "OFFER_QUOTA_LOW":
    case "OFFER_ENDED":
      return productId
        ? `/catalog/${encodeURIComponent(productId)}?tab=offers`
        : "/catalog";
    case "PROMOTION_SUGGESTION":
      return productId
        ? `/catalog/${encodeURIComponent(productId)}?tab=offers`
        : "/reports";
    default:
      return null;
  }
}
