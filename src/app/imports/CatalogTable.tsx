"use client";

import Link from "next/link";
import styles from "@/components/ui/table.module.scss";
import Thumbnail from "@/components/ui/Thumbnail";
import { formatDay } from "@/lib/dates";
import { CATALOG_KIND_LABELS } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import type { CatalogItem } from "@/types/Catalog";

const usdFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "USD",
});

const HEADERS = [
  "Artículo",
  "Tipo",
  "Editorial",
  "FOC",
  "Salida",
  "Precio USD",
  "Sugerido MXN",
  "Tienda",
];

interface CatalogTableProps {
  items: CatalogItem[];
  selected: ReadonlyMap<number, CatalogItem>;
  disabled: boolean;
  onSelect: (items: CatalogItem[], isSelected: boolean) => void;
}

export default function CatalogTable({
  items,
  selected,
  disabled,
  onSelect,
}: CatalogTableProps) {
  const selectable = items.filter(({ productId }) => productId === null);
  const selectedCount = selectable.filter(({ id }) => selected.has(id)).length;
  const isPageSelected =
    selectable.length > 0 && selectedCount === selectable.length;

  return (
    <div className="overflow-x-auto rounded-lg shadow-md">
      <table className={`${styles.table} w-full`}>
        <thead className="bg-gray-800 text-sm uppercase text-white">
          <tr>
            <th className="px-3 py-3 text-left">
              <input
                type="checkbox"
                aria-label="Seleccionar toda la página"
                className="size-5"
                ref={(input) => {
                  if (input) {
                    input.indeterminate = selectedCount > 0 && !isPageSelected;
                  }
                }}
                checked={isPageSelected}
                disabled={disabled || selectable.length === 0}
                onChange={({ target }) => onSelect(selectable, target.checked)}
              />
            </th>
            {HEADERS.map((header) => (
              <th key={header} className="px-3 py-3 text-left">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="transition hover:bg-gray-100">
              <td className="px-3 py-3">
                {item.productId === null && (
                  <input
                    type="checkbox"
                    aria-label={`Seleccionar ${item.title}`}
                    className="size-5"
                    checked={selected.has(item.id)}
                    disabled={disabled}
                    onChange={({ target }) => onSelect([item], target.checked)}
                  />
                )}
              </td>
              <td className="min-w-64 px-3 py-3">
                <div className="flex items-center gap-3">
                  <Thumbnail url={item.imageUrl ?? undefined} alt="" />
                  <div className="min-w-0">
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-gray-600">{item.code}</p>
                  </div>
                </div>
              </td>
              <td className="px-3 py-3">{CATALOG_KIND_LABELS[item.kind]}</td>
              <td className="px-3 py-3">{item.publisherName}</td>
              <td className="px-3 py-3">
                {item.focDate ? formatDay(item.focDate) : "—"}
              </td>
              <td className="px-3 py-3">
                {item.releaseDate ? formatDay(item.releaseDate) : "—"}
              </td>
              <td className="whitespace-nowrap px-3 py-3">
                {usdFormatter.format(item.priceUsdCents / 100)}
              </td>
              <td className="whitespace-nowrap px-3 py-3">
                {formatMoney(item.priceCents)}
              </td>
              <td className="px-3 py-3">
                {item.productId === null ? (
                  "—"
                ) : (
                  <Link
                    href={`/products/${item.productId}`}
                    aria-label={`Ver ${item.title} en la tienda`}
                    className="whitespace-nowrap text-blue-700 underline"
                  >
                    Ver producto
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
