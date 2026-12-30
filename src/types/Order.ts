export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";
export type ManualPaymentMethod = "TRANSFER" | "CASH";
export type PaymentMethod = "CARD" | "OXXO" | ManualPaymentMethod;
export type RefundStatus = "NONE" | "DONE" | "MANUAL_PENDING";
export type DeliveryMethod = "SHIPPING" | "PICKUP";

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

export interface OrderItemDelivery {
  method: DeliveryMethod;
  carrier: string | null;
  trackingNumber: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
}

export interface OrderItem {
  id: number;
  variantId: number;
  title: string;
  unitPriceCents: number;
  quantity: number;
  productSlug: string;
  imageUrl: string | null;
  /** `null` mientras el artículo no ha salido de la tienda. */
  delivery: OrderItemDelivery | null;
}

export interface AdminOrder {
  id: number;
  status: OrderStatus;
  isPreorder: boolean;
  paymentMethod: PaymentMethod | null;
  deliveryMethod: DeliveryMethod;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  /** `null` cuando se recoge en la tienda. */
  shippingAddress: ShippingAddress | null;
  expiresAt: string;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  refundStatus: RefundStatus;
  createdAt: string;
  items: OrderItem[];
  customer: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
  };
}
