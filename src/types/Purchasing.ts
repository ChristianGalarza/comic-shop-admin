import type { Distributor } from "./Catalog";

/** Lo que cierra un día con una distribuidora, y hasta cuándo reservan los clientes. */
export interface Closing {
  focDate: string;
  distributor: Distributor;
  /** Último día para reservar, `YYYY-MM-DD`. */
  closesOn: string;
  closesAt: string;
  /** Puesta a mano; si no, sale del ajuste general. */
  customCutoff: boolean;
}

export interface FocWeek extends Closing {
  /** Vendidas o apartadas que aún no se piden. */
  pendingCopies: number;
  unpaidCopies: number;
  purchaseOrders: { id: number; createdAt: string; closedAt: string | null }[];
}

interface PurchaseVariant {
  variantId: number;
  code: string;
  upc: string | null;
  title: string;
  variantName: string;
  imageUrl: string | null;
}

export interface FocLine extends PurchaseVariant {
  paidCopies: number;
  reservedCopies: number;
  alreadyOrdered: number;
}

export interface UnpaidCustomer {
  userId: string;
  name: string;
  phone: string | null;
  titles: string[];
  totalCents: number;
}

export interface FocDetail extends Closing {
  lines: FocLine[];
  unpaid: UnpaidCustomer[];
  /** Pedidos con pago sin confirmar. */
  pendingPayments: number;
}

export interface ChangeCutoffBody {
  distributor: Distributor;
  /** `null` vuelve al ajuste general. */
  closesOn: string | null;
}

export interface CreatePurchaseOrderBody {
  distributor: Distributor;
  focDate: string;
  lines: { variantId: number; shelfQty: number }[];
}

export interface PurchaseOrderSummary {
  id: number;
  distributor: Distributor;
  focDate: string;
  createdAt: string;
  closedAt: string | null;
  orderedCopies: number;
  receivedCopies: number;
}

export interface PurchaseOrderLine extends PurchaseVariant {
  id: number;
  demandQty: number;
  shelfQty: number;
  receivedQty: number;
}

export interface PurchaseOrderDetail extends PurchaseOrderSummary {
  lines: PurchaseOrderLine[];
}

export interface PurchaseOrderExport {
  filename: string;
  content: string;
}

export interface ReceiveBody {
  /** `quantity` es lo que llega ahora: la API lo suma a lo ya recibido. */
  lines: { lineId: number; quantity: number }[];
  close: boolean;
}

export interface Shortage {
  title: string;
  missing: number;
  customers: { name: string; phone: string | null; orderId: number | null }[];
}

export interface ReceiveResult {
  order: PurchaseOrderDetail;
  shortages: Shortage[];
}
