export interface SeriesRef {
  id: number;
  name: string;
  publisherName: string;
}

export interface SeriesSummary extends SeriesRef {
  next: {
    issueNumber: string | null;
    releaseDate: string | null;
    imageUrl: string | null;
  } | null;
}

/**
 * TO_PAY: falta pagarlo antes de la fecha límite. PAYING: tiene un pedido sin confirmar.
 * RESERVED: cliente de confianza, paga al recoger. MISSED: cerró sin pago.
 */
export type PullStatus =
  | "TO_PAY"
  | "PAYING"
  | "PAID"
  | "RESERVED"
  | "SKIPPED"
  | "MISSED";

export interface PullCover {
  id: number;
  name: string;
  imageUrl: string | null;
  unitPriceCents: number;
}

export interface PullItem {
  id: number;
  status: PullStatus;
  quantity: number;
  /** Se puede cambiar portada o cantidad, omitir o restaurar. */
  editable: boolean;
  closesAt: string;
  releaseDate: string | null;
  product: { id: number; title: string; slug: string; arrived: boolean };
  variant: { id: number; name: string; imageUrl: string | null };
  /** Portadas elegibles; incluye la actual. */
  covers: PullCover[];
  /** Ya trae el descuento de pull list. */
  unitPriceCents: number;
  orderId: number | null;
}

export interface Subscription {
  id: number;
  quantity: number;
  series: SeriesRef;
}

export interface PullList {
  discountPercent: number;
  items: PullItem[];
  subscriptions: Subscription[];
}

export interface SubscriptionBody {
  seriesId: number;
  quantity: number;
}

export interface PullItemBody {
  variantId?: number;
  quantity?: number;
  skipped?: boolean;
}
