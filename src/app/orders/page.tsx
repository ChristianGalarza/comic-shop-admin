"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useOrders } from "@/app/hooks/useOrders";
import Badge from "@/components/ui/Badge";
import ErrorMessage from "@/components/ui/ErrorMessage";
import styles from "@/components/ui/table.module.scss";
import { formatDateTime } from "@/lib/dates";
import {
  DELIVERY_METHOD_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import type { AdminOrder, OrderStatus } from "@/types/Order";
import { RefundBadge, StatusBadge } from "./OrderBadges";

const HEADERS = [
  "Pedido",
  "Fecha",
  "Cliente",
  "Total",
  "Pago",
  "Entrega",
  "Estado",
  "Reembolso",
];

const isOrderStatus = (value: string | null): value is OrderStatus =>
  value !== null && Object.hasOwn(ORDER_STATUS_LABELS, value);

function OrderList() {
  const router = useRouter();
  const param = useSearchParams().get("status");
  const status = isOrderStatus(param) ? param : null;
  const { data: orders, error, isPending, refetch } = useOrders(status);

  return (
    <>
      <label className="mb-6 flex flex-wrap items-center gap-3">
        <span className="font-medium">Estado</span>
        <select
          value={status ?? ""}
          onChange={({ target }) =>
            router.push(
              target.value ? `/orders?status=${target.value}` : "/orders",
            )
          }
          className="rounded border bg-white p-2"
        >
          <option value="">Todos</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      {error && (
        <ErrorMessage
          title="No pudimos cargar los pedidos"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {orders?.length === 0 && (
        <p>{status ? "No hay pedidos en este estado." : "Aún no hay pedidos."}</p>
      )}
      {orders && orders.length > 0 && <OrdersTable orders={orders} />}
    </>
  );
}

function OrdersTable({ orders }: { orders: AdminOrder[] }) {
  return (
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
          {orders.map((order) => (
            <tr key={order.id} className="transition hover:bg-gray-100">
              <td className="whitespace-nowrap px-4 py-4">
                <Link
                  href={`/orders/${order.id}`}
                  className="mr-2 font-semibold text-blue-700 underline"
                >
                  #{order.id}
                </Link>
                {order.isPreorder && <Badge label="Preventa" tone="blue" />}
              </td>
              <td className="whitespace-nowrap px-4 py-4">
                {formatDateTime(order.createdAt)}
              </td>
              <td className="px-4 py-4">
                <p>{order.customer.name}</p>
                <p className="text-sm text-gray-600">
                  {order.customer.email ?? order.customer.phone}
                </p>
              </td>
              <td className="whitespace-nowrap px-4 py-4">
                {formatMoney(order.totalCents)}
              </td>
              <td className="px-4 py-4">
                {order.paymentMethod
                  ? PAYMENT_METHOD_LABELS[order.paymentMethod]
                  : "—"}
              </td>
              <td className="px-4 py-4">
                {DELIVERY_METHOD_LABELS[order.deliveryMethod]}
              </td>
              <td className="px-4 py-4">
                <StatusBadge status={order.status} />
              </td>
              <td className="px-4 py-4">
                <RefundBadge refundStatus={order.refundStatus} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold">Pedidos</h1>
      <Suspense fallback={<p>Cargando...</p>}>
        <OrderList />
      </Suspense>
    </main>
  );
}
