"use client";

import Link from "next/link";
import { useState } from "react";
import { useUpdatePullItem } from "@/app/hooks/useCustomers";
import Button from "@/components/ui/buttons/Button";
import { useNotify } from "@/components/ui/Notices";
import styles from "@/components/ui/table.module.scss";
import Thumbnail from "@/components/ui/Thumbnail";
import { formatCutoff, formatDay } from "@/lib/dates";
import { getErrorMessage } from "@/lib/errors";
import { formatMoney } from "@/lib/money";
import type { CustomerDetail } from "@/types/Customer";
import type { PullItem, PullItemBody } from "@/types/PullList";
import { cardClass } from "./card";
import PayDialog from "./PayDialog";
import PullStatusBadge from "./PullStatusBadge";
import QuantitySelect from "./QuantitySelect";

const HEADERS = [
  "Número",
  "Portada",
  "Copias",
  "Precio",
  "Fecha límite",
  "Estado",
];

const isPayable = ({ status }: PullItem) =>
  status === "TO_PAY" || status === "RESERVED";

export default function PullItemsSection({
  customer,
}: {
  customer: CustomerDetail;
}) {
  const { items, discountPercent } = customer.pullList;
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<number>>(
    new Set(),
  );
  const [isPaying, setIsPaying] = useState(false);
  const notify = useNotify();
  const updateItem = useUpdatePullItem(customer.id);

  const payable = items.filter(isPayable);
  // Se cruza con lo vigente: un número elegido pudo pagarse o cerrarse mientras tanto.
  const selected = payable.filter(({ id }) => selectedIds.has(id));

  const toggle = (id: number) => {
    const next = new Set(selectedIds);
    if (!next.delete(id)) next.add(id);
    setSelectedIds(next);
  };

  const update = (item: PullItem, body: PullItemBody) =>
    updateItem.mutate(
      { itemId: item.id, body },
      {
        onSuccess: () => notify("success", `"${item.product.title}" actualizado`),
        onError: (error) => notify("error", getErrorMessage(error)),
      },
    );

  return (
    <section className={cardClass}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Números de su pull list</h2>
          {discountPercent > 0 && (
            <p className="text-sm text-gray-600">
              Los precios ya incluyen {discountPercent}% de descuento.
            </p>
          )}
        </div>
        {payable.length > 0 && (
          <Button
            label={
              selected.length > 0
                ? `Registrar pago (${selected.length})`
                : "Registrar pago"
            }
            disabled={selected.length === 0}
            onClick={() => setIsPaying(true)}
          />
        )}
      </div>

      {items.length === 0 ? (
        <p>No tiene números abiertos. Aparecen al agregarle una serie.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className={`${styles.table} w-full`}>
            <thead className="bg-gray-800 text-sm uppercase text-white">
              <tr>
                <th className="px-3 py-3 text-left">
                  <input
                    type="checkbox"
                    aria-label="Elegir todos los que se pueden pagar"
                    disabled={payable.length === 0}
                    checked={
                      payable.length > 0 && selected.length === payable.length
                    }
                    onChange={({ target }) =>
                      setSelectedIds(
                        new Set(
                          target.checked ? payable.map(({ id }) => id) : [],
                        ),
                      )
                    }
                  />
                </th>
                {HEADERS.map((header) => (
                  <th key={header} className="px-3 py-3 text-left">
                    {header}
                  </th>
                ))}
                <th className="px-3 py-3 text-left">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <PullItemRow
                  key={item.id}
                  item={item}
                  isSelected={selectedIds.has(item.id)}
                  isPending={updateItem.isPending}
                  onToggle={() => toggle(item.id)}
                  onUpdate={(body) => update(item, body)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isPaying && (
        <PayDialog
          customer={customer}
          items={selected}
          onClose={() => setIsPaying(false)}
        />
      )}
    </section>
  );
}

interface PullItemRowProps {
  item: PullItem;
  isSelected: boolean;
  isPending: boolean;
  onToggle: () => void;
  onUpdate: (body: PullItemBody) => void;
}

function PullItemRow({
  item,
  isSelected,
  isPending,
  onToggle,
  onUpdate,
}: PullItemRowProps) {
  const { product, variant } = item;
  const isSkipped = item.status === "SKIPPED";
  const canEdit = item.editable && !isSkipped;

  return (
    <tr className="transition hover:bg-gray-100">
      <td className="px-3 py-3">
        {isPayable(item) && (
          <input
            type="checkbox"
            aria-label={`Elegir ${product.title}`}
            checked={isSelected}
            onChange={onToggle}
          />
        )}
      </td>
      <td className="min-w-56 px-3 py-3">
        <div className="flex items-center gap-3">
          <Thumbnail url={variant.imageUrl ?? undefined} alt="" />
          <div>
            <Link
              href={`/products/${product.id}`}
              className="font-semibold hover:underline"
            >
              {product.title}
            </Link>
            <p className="text-sm text-gray-600">
              {product.arrived
                ? "Ya está en la tienda"
                : item.releaseDate && `Sale el ${formatDay(item.releaseDate)}`}
            </p>
          </div>
        </div>
      </td>
      <td className="min-w-48 px-3 py-3">
        {canEdit && item.covers.length > 1 ? (
          <select
            aria-label={`Portada de ${product.title}`}
            value={variant.id}
            disabled={isPending}
            onChange={({ target }) =>
              onUpdate({ variantId: Number(target.value) })
            }
            className="w-full rounded border bg-white p-2"
          >
            {item.covers.map((cover) => (
              <option key={cover.id} value={cover.id}>
                {cover.name} · {formatMoney(cover.unitPriceCents)}
              </option>
            ))}
          </select>
        ) : (
          variant.name
        )}
      </td>
      <td className="px-3 py-3">
        {canEdit ? (
          <QuantitySelect
            aria-label={`Copias de ${product.title}`}
            value={item.quantity}
            disabled={isPending}
            onChange={(quantity) => onUpdate({ quantity })}
          />
        ) : (
          item.quantity
        )}
      </td>
      <td className="whitespace-nowrap px-3 py-3">
        {formatMoney(item.unitPriceCents)}
      </td>
      <td className="min-w-40 px-3 py-3 text-sm">
        {formatCutoff(item.closesAt)}
      </td>
      <td className="px-3 py-3">
        <PullStatusBadge status={item.status} />
        {item.orderId !== null && (
          <Link
            href={`/orders/${item.orderId}`}
            className="mt-1 block whitespace-nowrap text-sm text-blue-700 underline"
          >
            Pedido #{item.orderId}
          </Link>
        )}
      </td>
      <td className="px-3 py-3">
        {item.editable && (
          <Button
            label={isSkipped ? "Restaurar" : "Omitir"}
            aria-label={`${isSkipped ? "Restaurar" : "Omitir"} ${product.title}`}
            variant="secondary"
            size="sm"
            disabled={isPending}
            onClick={() => onUpdate({ skipped: !isSkipped })}
          />
        )}
      </td>
    </tr>
  );
}
