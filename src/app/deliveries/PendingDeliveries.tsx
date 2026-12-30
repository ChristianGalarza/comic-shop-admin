"use client";

import Link from "next/link";
import { useState } from "react";
import { usePendingDeliveries } from "@/app/hooks/useDeliveries";
import Button, { buttonClass } from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { inputClass } from "@/components/ui/Field";
import Thumbnail from "@/components/ui/Thumbnail";
import { DELIVERY_METHOD_LABELS } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { normalize } from "@/lib/text";
import { arrivedUrl } from "@/lib/whatsapp";
import type { PendingDelivery } from "@/types/Delivery";
import DeliveryDialog from "./DeliveryDialog";

const titlesOf = ({ items, reserved }: PendingDelivery) =>
  [...items, ...reserved].map(({ title }) => title);

const matches = (box: PendingDelivery, search: string) =>
  [box.customer.name, box.customer.phone ?? "", ...titlesOf(box)].some((text) =>
    normalize(text).includes(search),
  );

export default function PendingDeliveries() {
  const { data: boxes, error, isPending, refetch } = usePendingDeliveries();
  const [search, setSearch] = useState("");
  // El diálogo vive aquí: al entregar todo, la caja desaparece de la lista.
  const [delivering, setDelivering] = useState<PendingDelivery | null>(null);

  const query = normalize(search.trim());
  const visible = boxes?.filter((box) => matches(box, query));

  return (
    <>
      {boxes && boxes.length > 0 && (
        <input
          type="search"
          value={search}
          aria-label="Buscar cajas"
          placeholder="Cliente, teléfono o cómic..."
          onChange={(event) => setSearch(event.target.value)}
          className={`${inputClass} mb-6 max-w-sm`}
        />
      )}
      {error && (
        <ErrorMessage
          title="No pudimos cargar las cajas"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {boxes?.length === 0 && (
        <p>
          No hay nada por entregar. Las cajas aparecen al registrar lo que llegó
          en{" "}
          <Link href="/purchases" className="text-blue-700 underline">
            los pedidos a la distribuidora
          </Link>
          .
        </p>
      )}
      {boxes && boxes.length > 0 && visible?.length === 0 && (
        <p>No hay cajas que coincidan con &quot;{search.trim()}&quot;.</p>
      )}
      {visible && visible.length > 0 && (
        <ul className="grid items-start gap-6 lg:grid-cols-2">
          {visible.map((box) => (
            <Box
              key={box.customer.id}
              box={box}
              onDeliver={() => setDelivering(box)}
            />
          ))}
        </ul>
      )}
      {delivering && (
        <DeliveryDialog box={delivering} onClose={() => setDelivering(null)} />
      )}
    </>
  );
}

function Box({
  box,
  onDeliver,
}: {
  box: PendingDelivery;
  onDeliver: () => void;
}) {
  const { customer, items, reserved } = box;
  const { name, phone } = customer;

  return (
    <li className="rounded-2xl bg-white p-4 shadow-xl sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="break-words text-lg font-bold">
            <Link
              href={`/customers/${customer.id}`}
              className="hover:underline"
            >
              {name}
            </Link>
          </h2>
          <p className="break-words text-sm text-gray-600">
            {phone ?? customer.email ?? "Sin teléfono ni correo"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {phone && (
            <a
              href={arrivedUrl({ name, phone }, titlesOf(box))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Avisar a ${name} por WhatsApp`}
              className={buttonClass("secondary", "sm")}
            >
              Avisar por WhatsApp
            </a>
          )}
          <Button
            label="Entregar"
            aria-label={`Entregar a ${name}`}
            size="sm"
            onClick={onDeliver}
          />
        </div>
      </div>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={item.orderItemId} className="flex items-center gap-3">
            <Thumbnail url={item.imageUrl ?? undefined} alt="" />
            <div className="min-w-0">
              <p className="break-words font-medium">
                {item.quantity} × {item.title}
              </p>
              <p className="text-sm text-gray-600">
                <Link
                  href={`/orders/${item.orderId}`}
                  className="text-blue-700 underline"
                >
                  Pedido #{item.orderId}
                </Link>{" "}
                · Pagado · {DELIVERY_METHOD_LABELS[item.deliveryMethod]}
              </p>
            </div>
          </li>
        ))}
        {reserved.map((item) => (
          <li key={item.pullItemId} className="flex items-center gap-3">
            <Thumbnail url={item.imageUrl ?? undefined} alt="" />
            <div className="min-w-0">
              <p className="break-words font-medium">
                {item.quantity} × {item.title}
              </p>
              <p className="text-sm font-semibold text-yellow-800">
                Apartado, falta cobrar{" "}
                {formatMoney(item.unitPriceCents * item.quantity)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </li>
  );
}
