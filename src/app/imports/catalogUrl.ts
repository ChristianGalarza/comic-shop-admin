import { CATALOG_KIND_LABELS } from "@/lib/labels";
import type { CatalogKind, CatalogQuery } from "@/types/Catalog";

const isKind = (value: string | null): value is CatalogKind =>
  value !== null && Object.hasOwn(CATALOG_KIND_LABELS, value);

const isDay = (value: string | null): value is string =>
  value !== null &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value));

/** La URL la puede editar cualquiera: lo que no es válido se ignora. */
export const readCatalogQuery = (params: URLSearchParams): CatalogQuery => {
  const focDate = params.get("foc");
  const kind = params.get("kind");
  const published = params.get("published");
  return {
    q: params.get("q") ?? "",
    focDate: isDay(focDate) ? focDate : null,
    publisher: params.get("publisher") || null,
    kind: isKind(kind) ? kind : null,
    published:
      published === "true" ? true : published === "false" ? false : null,
    page: Math.max(1, Math.trunc(Number(params.get("page"))) || 1),
  };
};

export const catalogUrl = (query: CatalogQuery): string => {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.focDate) params.set("foc", query.focDate);
  if (query.publisher) params.set("publisher", query.publisher);
  if (query.kind) params.set("kind", query.kind);
  if (query.published !== null) {
    params.set("published", String(query.published));
  }
  if (query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return search ? `/imports?${search}` : "/imports";
};
