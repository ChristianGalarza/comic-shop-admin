import type { WithoutNulls } from "@/lib/body";
import type { Distributor } from "./Catalog";
import type { PersonRef } from "./Person";
import type { Publisher } from "./Publisher";

export type ProductType = "COMIC" | "MERCH";
export type Condition = "NEW" | "USED";

export interface VariantImage {
  path: string;
  url: string;
}

export interface AdminVariant {
  id: number;
  productId: number;
  sku: string;
  name: string;
  condition: Condition;
  grade: string | null;
  conditionNotes: string | null;
  coverArtistId: number | null;
  coverArtist: PersonRef | null;
  priceCents: number;
  stock: number;
  reserved: number;
  available: number;
  /** Hasta la fecha límite se vende sin cupo; el stock son solo los extras. */
  openPreorder: boolean;
  active: boolean;
  images: VariantImage[];
}

export interface AdminProduct {
  id: number;
  type: ProductType;
  title: string;
  slug: string;
  description: string;
  publisherId: number | null;
  writerId: number | null;
  drawerId: number | null;
  publisher: Publisher | null;
  writer: PersonRef | null;
  drawer: PersonRef | null;
  releaseDate: string | null;
  /** Desde aquí hasta `issueNumber`, solo lectura: los pone la importación o la recepción. */
  focDate: string | null;
  preorderClosesAt: string | null;
  arrivedAt: string | null;
  seriesId: number | null;
  issueNumber: string | null;
  featured: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  variants: AdminVariant[];
}

/**
 * IN_STORE: en existencia. TO_ORDER: falta pedirlo a la distribuidora. ORDERED: pedido, por
 * llegar. MISSED: su FOC pasó sin pedirse.
 */
export type ProductStage = "IN_STORE" | "TO_ORDER" | "ORDERED" | "MISSED";

export interface ListedProduct extends AdminProduct {
  supply: {
    distributor: Distributor | null;
    /** Copias de clientes que faltan por pedir. */
    paidCopies: number;
    reservedCopies: number;
    /** Copias en pedidos sin cerrar. */
    orderedCopies: number;
    purchaseOrderIds: number[];
  };
}

export interface VariantBody {
  sku: string;
  name: string;
  condition: Condition;
  grade: string | null;
  conditionNotes: string | null;
  coverArtistId: number | null;
  priceCents: number;
  stock: number;
  openPreorder: boolean;
  active: boolean;
}

export interface ProductBody {
  title: string;
  description: string;
  publisherId: number | null;
  writerId: number | null;
  drawerId: number | null;
  releaseDate: string | null;
  featured: boolean;
  active: boolean;
}

/** En las altas los campos vacíos se omiten; en las ediciones se envían como `null`. */
export type CreateVariantBody = WithoutNulls<VariantBody>;
export type CreateProductBody = WithoutNulls<ProductBody> & {
  type: ProductType;
  variant: CreateVariantBody;
};
