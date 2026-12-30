"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDeliveries, useUpdateDelivery } from "@/app/hooks/useDeliveries";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import Pagination from "@/components/ui/Pagination";
import styles from "@/components/ui/table.module.scss";
import { changedFields } from "@/lib/body";
import { formatDateTime } from "@/lib/dates";
import { DELIVERY_METHOD_LABELS } from "@/lib/labels";
import type { Delivery } from "@/types/Delivery";

const HEADERS = [
  "Fecha",
  "Cliente",
  "Artículos",
  "Entrega",
  "Guía",
  "Estado",
  "Acciones",
];

const historyUrl = (page: number) =>
  page > 1 ? `/deliveries?tab=history&page=${page}` : "/deliveries?tab=history";

type OpenDialog = { type: "tracking" | "delivered"; delivery: Delivery } | null;

export default function DeliveryHistory({ page }: { page: number }) {
  const router = useRouter();
  const { data, error, isPending, isPlaceholderData, refetch } =
    useDeliveries(page);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const close = () => setDialog(null);

  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const isPastEnd = Boolean(data) && !isPlaceholderData && page > lastPage;

  useEffect(() => {
    if (isPastEnd) router.replace(historyUrl(lastPage));
  }, [isPastEnd, lastPage, router]);

  return (
    <>
      {error && (
        <ErrorMessage
          title="No pudimos cargar las entregas"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {data && data.total === 0 && <p>Aún no hay entregas.</p>}
      {data && data.items.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg shadow-md">
            <table className={`${styles.table} w-full`}>
              <thead className="bg-gray-800 text-sm uppercase text-white">
                <tr>
                  {HEADERS.map((header) => (
                    <th key={header} className="px-4 py-3 text-left">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.items.map((delivery) => (
                  <DeliveryRow
                    key={delivery.id}
                    delivery={delivery}
                    onOpen={(type) => setDialog({ type, delivery })}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            data={data}
            noun={["entrega", "entregas"]}
            onPage={(next) => router.push(historyUrl(next))}
          />
        </>
      )}
      {dialog?.type === "tracking" && (
        <TrackingDialog delivery={dialog.delivery} onClose={close} />
      )}
      {dialog?.type === "delivered" && (
        <DeliveredDialog delivery={dialog.delivery} onClose={close} />
      )}
    </>
  );
}

function DeliveryRow({
  delivery,
  onOpen,
}: {
  delivery: Delivery;
  onOpen: (type: "tracking" | "delivered") => void;
}) {
  const { customer, address, carrier, trackingNumber, deliveredAt } = delivery;

  return (
    <tr className="transition hover:bg-gray-100">
      <td className="whitespace-nowrap px-4 py-3">
        {formatDateTime(delivery.createdAt)}
      </td>
      <td className="px-4 py-3">
        <Link
          href={`/customers/${customer.id}`}
          className="font-semibold text-blue-700 underline"
        >
          {customer.name}
        </Link>
      </td>
      <td className="min-w-56 px-4 py-3">
        <ul>
          {delivery.items.map((item) => (
            <li key={item.id}>
              {item.quantity} × {item.title}{" "}
              <Link
                href={`/orders/${item.orderId}`}
                className="whitespace-nowrap text-sm text-blue-700 underline"
              >
                Pedido #{item.orderId}
              </Link>
            </li>
          ))}
        </ul>
      </td>
      <td className="min-w-48 px-4 py-3">
        <p>{DELIVERY_METHOD_LABELS[delivery.method]}</p>
        {address && (
          <p className="text-sm text-gray-600">
            {address.recipientName}, {address.street}, {address.city},{" "}
            {address.state}, C.P. {address.zipCode}
          </p>
        )}
      </td>
      <td className="px-4 py-3">
        {[carrier, trackingNumber].filter(Boolean).join(" · ") || "—"}
      </td>
      <td className="px-4 py-3">
        {deliveredAt ? (
          <>
            <Badge label="Entregada" tone="green" />
            <p className="mt-1 whitespace-nowrap text-sm text-gray-600">
              {formatDateTime(deliveredAt)}
            </p>
          </>
        ) : (
          <Badge label="En camino" tone="blue" />
        )}
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          {delivery.method === "SHIPPING" && (
            <Button
              label={trackingNumber ? "Editar guía" : "Agregar guía"}
              aria-label={`${trackingNumber ? "Editar" : "Agregar"} guía de ${customer.name}`}
              variant="secondary"
              size="sm"
              onClick={() => onOpen("tracking")}
            />
          )}
          {!deliveredAt && (
            <Button
              label="Marcar entregada"
              aria-label={`Marcar entregada la de ${customer.name}`}
              size="sm"
              onClick={() => onOpen("delivered")}
            />
          )}
        </div>
      </td>
    </tr>
  );
}

interface DeliveryActionProps {
  delivery: Delivery;
  onClose: () => void;
}

function TrackingDialog({ delivery, onClose }: DeliveryActionProps) {
  const notify = useNotify();
  const update = useUpdateDelivery();
  const [carrier, setCarrier] = useState(delivery.carrier ?? "");
  const [trackingNumber, setTrackingNumber] = useState(
    delivery.trackingNumber ?? "",
  );

  const save = () => {
    const body = changedFields(
      { carrier: delivery.carrier, trackingNumber: delivery.trackingNumber },
      {
        carrier: carrier.trim() || null,
        trackingNumber: trackingNumber.trim() || null,
      },
    );
    if (Object.keys(body).length === 0) return onClose();
    update.mutate(
      { id: delivery.id, body },
      {
        onSuccess: () => {
          notify("success", "Guía guardada");
          onClose();
        },
      },
    );
  };

  return (
    <ConfirmDialog
      title={`Guía de ${delivery.customer.name}`}
      confirmLabel="Guardar"
      variant="primary"
      isPending={update.isPending}
      error={update.error}
      onClose={onClose}
      onConfirm={save}
    >
      <fieldset disabled={update.isPending} className="flex flex-col gap-4">
        <Field id="carrier" label="Paquetería">
          <input
            id="carrier"
            value={carrier}
            onChange={(event) => setCarrier(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Field id="tracking-number" label="Número de guía">
          <input
            id="tracking-number"
            value={trackingNumber}
            onChange={(event) => setTrackingNumber(event.target.value)}
            className={inputClass}
          />
        </Field>
      </fieldset>
    </ConfirmDialog>
  );
}

function DeliveredDialog({ delivery, onClose }: DeliveryActionProps) {
  const notify = useNotify();
  const update = useUpdateDelivery();

  return (
    <ConfirmDialog
      title="Marcar como entregada"
      confirmLabel="Marcar como entregada"
      variant="primary"
      isPending={update.isPending}
      error={update.error}
      onClose={onClose}
      onConfirm={() =>
        update.mutate(
          { id: delivery.id, body: { delivered: true } },
          {
            onSuccess: () => {
              notify("success", "Entrega marcada como entregada");
              onClose();
            },
          },
        )
      }
    >
      <p>
        Confirma que <strong>{delivery.customer.name}</strong> ya recibió su
        paquete. No se puede deshacer.
      </p>
    </ConfirmDialog>
  );
}
