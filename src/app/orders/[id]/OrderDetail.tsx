"use client";

import Link from "next/link";
import { useOrder } from "@/app/hooks/useOrders";
import Badge from "@/components/ui/Badge";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Thumbnail from "@/components/ui/Thumbnail";
import { formatDateTime } from "@/lib/dates";
import { DELIVERY_METHOD_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import type { AdminOrder, OrderItemDelivery } from "@/types/Order";
import { RefundBadge, StatusBadge } from "../OrderBadges";
import OrderActions from "./OrderActions";

const cardClass = "rounded-2xl bg-white p-4 shadow-xl sm:p-6";

export default function OrderDetail({ id }: { id: number }) {
  const { data: order, error, isPending, refetch } = useOrder(id);

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6">
      <Link href="/orders" className="text-blue-700 underline">
        ← Pedidos
      </Link>
      {error && (
        <ErrorMessage
          title="No pudimos cargar el pedido"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p className="mt-4">Cargando...</p>}
      {order && (
        <div className="mt-4 flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold">Pedido #{order.id}</h1>
            <StatusBadge status={order.status} />
            {order.isPreorder && <Badge label="Preventa" tone="blue" />}
          </div>
          <OrderActions order={order} />
          <Items order={order} />
          <div className="grid gap-6 md:grid-cols-2">
            <Customer order={order} />
            <Timeline order={order} />
          </div>
        </div>
      )}
    </main>
  );
}

function Items({ order }: { order: AdminOrder }) {
  return (
    <section className={cardClass}>
      <h2 className="mb-4 text-lg font-bold">Artículos</h2>
      <ul className="flex flex-col gap-4">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-4">
            <Thumbnail url={item.imageUrl ?? undefined} alt="" />
            <div className="min-w-0 flex-1">
              <p className="break-words font-semibold">{item.title}</p>
              <p className="text-sm text-gray-600">
                {item.quantity} × {formatMoney(item.unitPriceCents)}
              </p>
              {item.delivery && <ItemDelivery delivery={item.delivery} />}
              {!item.delivery && order.status === "PAID" && (
                <p className="text-sm text-gray-600">Pendiente de entregar</p>
              )}
            </div>
            <p className="whitespace-nowrap font-medium">
              {formatMoney(item.unitPriceCents * item.quantity)}
            </p>
          </li>
        ))}
      </ul>
      <dl className="mt-4 grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-t pt-4 text-right">
        <dt>Subtotal</dt>
        <dd>{formatMoney(order.subtotalCents)}</dd>
        <dt>Envío</dt>
        <dd>{formatMoney(order.shippingCents)}</dd>
        <dt className="font-bold">Total</dt>
        <dd className="font-bold">{formatMoney(order.totalCents)}</dd>
      </dl>
    </section>
  );
}

function ItemDelivery({ delivery }: { delivery: OrderItemDelivery }) {
  const { method, carrier, trackingNumber, shippedAt, deliveredAt } = delivery;
  const details = [
    DELIVERY_METHOD_LABELS[method],
    carrier,
    trackingNumber && `Guía ${trackingNumber}`,
    deliveredAt
      ? `Entregado el ${formatDateTime(deliveredAt)}`
      : method === "SHIPPING" &&
        shippedAt &&
        `Enviado el ${formatDateTime(shippedAt)}`,
  ];
  return (
    <p className="break-words text-sm text-gray-600">
      {details.filter(Boolean).join(" · ")}
    </p>
  );
}

function Customer({ order }: { order: AdminOrder }) {
  const { customer, deliveryMethod, shippingAddress } = order;
  return (
    <section className={`${cardClass} break-words`}>
      <h2 className="mb-4 text-lg font-bold">Cliente y entrega</h2>
      <p>{customer.name}</p>
      <p className="text-gray-600">{customer.email ?? "Sin correo"}</p>
      <p className="text-gray-600">
        {customer.phone ? `Tel. ${customer.phone}` : "Sin teléfono"}
      </p>
      <p className="mt-4 font-medium">
        {DELIVERY_METHOD_LABELS[deliveryMethod]}
      </p>
      {shippingAddress && (
        <address className="not-italic">
          <p>{shippingAddress.recipientName}</p>
          <p>{shippingAddress.street}</p>
          <p>
            {shippingAddress.city}, {shippingAddress.state}, C.P.{" "}
            {shippingAddress.zipCode}
          </p>
          <p>{shippingAddress.country}</p>
          <p>Tel. {shippingAddress.phone}</p>
          {shippingAddress.references && (
            <p className="mt-2 text-gray-600">
              Referencias: {shippingAddress.references}
            </p>
          )}
        </address>
      )}
    </section>
  );
}

function Timeline({ order }: { order: AdminOrder }) {
  const dates = [
    ["Creado", order.createdAt],
    ["Vence", order.status === "PENDING" ? order.expiresAt : null],
    ["Pagado", order.paidAt],
    ["Enviado", order.deliveryMethod === "SHIPPING" ? order.shippedAt : null],
    ["Entregado", order.deliveredAt],
    ["Cancelado", order.cancelledAt],
  ] as const;

  return (
    <section className={cardClass}>
      <h2 className="mb-4 text-lg font-bold">Pago y fechas</h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="text-gray-600">Método de pago</dt>
        <dd>
          {order.paymentMethod
            ? PAYMENT_METHOD_LABELS[order.paymentMethod]
            : "—"}
        </dd>
        <dt className="text-gray-600">Reembolso</dt>
        <dd>
          <RefundBadge refundStatus={order.refundStatus} />
        </dd>
        {dates.map(
          ([label, date]) =>
            date && (
              <div key={label} className="contents">
                <dt className="text-gray-600">{label}</dt>
                <dd>{formatDateTime(date)}</dd>
              </div>
            ),
        )}
        {order.cancelReason && (
          <>
            <dt className="text-gray-600">Motivo</dt>
            <dd className="min-w-0 break-words">{order.cancelReason}</dd>
          </>
        )}
      </dl>
    </section>
  );
}
