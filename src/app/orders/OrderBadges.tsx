import Badge, { type BadgeTone } from "@/components/ui/Badge";
import { ORDER_STATUS_LABELS, REFUND_STATUS_LABELS } from "@/lib/labels";
import type { AdminOrder, OrderStatus, RefundStatus } from "@/types/Order";

const STATUS_TONES: Record<OrderStatus, BadgeTone> = {
  PENDING: "yellow",
  PAID: "blue",
  SHIPPED: "blue",
  DELIVERED: "green",
  CANCELLED: "gray",
};

const REFUND_TONES: Record<RefundStatus, BadgeTone> = {
  NONE: "gray",
  DONE: "green",
  MANUAL_PENDING: "red",
};

export function StatusBadge({ status }: Pick<AdminOrder, "status">) {
  return (
    <Badge label={ORDER_STATUS_LABELS[status]} tone={STATUS_TONES[status]} />
  );
}

export function RefundBadge({ refundStatus }: Pick<AdminOrder, "refundStatus">) {
  if (refundStatus === "NONE") return "—";
  return (
    <Badge
      label={REFUND_STATUS_LABELS[refundStatus]}
      tone={REFUND_TONES[refundStatus]}
    />
  );
}
