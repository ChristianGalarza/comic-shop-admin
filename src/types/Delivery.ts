import type { Address } from "./Customer";
import type {
  DeliveryMethod,
  ManualPaymentMethod,
  ShippingAddress,
} from "./Order";

export interface PendingItem {
  orderItemId: number;
  orderId: number;
  title: string;
  quantity: number;
  deliveryMethod: DeliveryMethod;
  imageUrl: string | null;
}

/** Apartado de un cliente de confianza: se cobra al entregarlo. */
export interface ReservedItem {
  pullItemId: number;
  title: string;
  quantity: number;
  unitPriceCents: number;
  imageUrl: string | null;
}

export interface PendingDelivery {
  customer: {
    id: string;
    name: string;
    phone: string | null;
    email: string | null;
    addresses: Address[];
  };
  items: PendingItem[];
  reserved: ReservedItem[];
}

export interface Delivery {
  id: number;
  customer: { id: string; name: string; phone: string | null };
  method: DeliveryMethod;
  address: ShippingAddress | null;
  carrier: string | null;
  trackingNumber: string | null;
  createdAt: string;
  shippedAt: string | null;
  deliveredAt: string | null;
  items: { id: number; orderId: number; title: string; quantity: number }[];
}

export interface CreateDeliveryBody {
  userId: string;
  method: DeliveryMethod;
  orderItemIds?: number[];
  pullItemIds?: number[];
  /** Obligatorio con `pullItemIds`. */
  payment?: ManualPaymentMethod;
  /** Sin ella se envía a la dirección del primer pedido. */
  addressId?: number;
  carrier?: string;
  trackingNumber?: string;
  delivered?: boolean;
}

export interface UpdateDeliveryBody {
  carrier?: string | null;
  trackingNumber?: string | null;
  delivered?: true;
}
