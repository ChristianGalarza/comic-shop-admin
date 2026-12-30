export type Distributor = "LUNAR" | "PRH";
export type CatalogKind =
  | "ISSUE"
  | "REPRINT"
  | "INCENTIVE"
  | "BUNDLE"
  | "OTHER";

export interface ImportRun {
  id: number;
  distributor: Distributor;
  label: string;
  status: "RUNNING" | "DONE" | "FAILED";
  total: number;
  created: number;
  updated: number;
  skipped: number;
  published: number;
  error: string | null;
  createdAt: string;
  finishedAt: string | null;
}

export interface CatalogItem {
  id: number;
  distributor: Distributor;
  code: string;
  kind: CatalogKind;
  title: string;
  publisherName: string;
  seriesName: string;
  issueNumber: string | null;
  coverLabel: string | null;
  mainCover: boolean;
  /** Centavos de dólar. */
  priceUsdCents: number;
  /** Precio sugerido, en centavos MXN. */
  priceCents: number;
  focDate: string | null;
  releaseDate: string | null;
  writer: string | null;
  artist: string | null;
  coverArtist: string | null;
  imageUrl: string | null;
  /** Si no es nulo, ya está en la tienda. */
  productId: number | null;
}

/** Valores con los que se puede filtrar el catálogo. */
export interface CatalogFilters {
  focDates: string[];
  publishers: string[];
}

export interface CatalogQuery {
  q: string;
  focDate: string | null;
  publisher: string | null;
  kind: CatalogKind | null;
  published: boolean | null;
  page: number;
}

export interface LunarImportBody {
  /** Rango de fechas FOC, `YYYY-MM-DD`; se traen los lunes que incluye. */
  from: string;
  to: string;
}

export interface PublishResult {
  published: number;
  skipped: { id: number; reason: string }[];
}
