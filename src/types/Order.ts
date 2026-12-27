export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";
export type PaymentMethod = "CARD" | "OXXO";
export type RefundStatus = "NONE" | "DONE" | "MANUAL_PENDING";

export interface ShippingAddress {
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  references: string | null;
}

export interface OrderItem {
  id: number;
  variantId: number;
  title: string;
  unitPriceCents: number;
  quantity: number;
  productSlug: string;
  imageUrl: string | null;
}

export interface AdminOrder {
  id: number;
  status: OrderStatus;
  isPreorder: boolean;
  paymentMethod: PaymentMethod | null;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  shippingAddress: ShippingAddress;
  expiresAt: string;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  refundStatus: RefundStatus;
  createdAt: string;
  items: OrderItem[];
  customer: { id: string; name: string; email: string };
}
