import type { CatalogKind, Distributor } from "@/types/Catalog";
import type {
  DeliveryMethod,
  OrderStatus,
  PaymentMethod,
  RefundStatus,
} from "@/types/Order";
import type { Condition, ProductType } from "@/types/Product";

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  COMIC: "Cómic",
  MERCH: "Mercancía",
};

export const CONDITION_LABELS: Record<Condition, string> = {
  NEW: "Nuevo",
  USED: "Usado",
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pendiente de pago",
  PAID: "Pagado",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CARD: "Tarjeta",
  OXXO: "OXXO",
  TRANSFER: "Transferencia",
  CASH: "Efectivo",
};

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  SHIPPING: "Envío",
  PICKUP: "Recoger en tienda",
};

export const REFUND_STATUS_LABELS: Record<RefundStatus, string> = {
  NONE: "Sin reembolso",
  DONE: "Reembolsado",
  MANUAL_PENDING: "Reembolso manual pendiente",
};

export const DISTRIBUTOR_LABELS: Record<Distributor, string> = {
  LUNAR: "Lunar",
  PRH: "PRH",
};

export const CATALOG_KIND_LABELS: Record<CatalogKind, string> = {
  ISSUE: "Número",
  REPRINT: "Reimpresión",
  INCENTIVE: "Portada incentivo",
  BUNDLE: "Paquete",
  OTHER: "Otro",
};
