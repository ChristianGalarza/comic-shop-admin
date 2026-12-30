"use client";

import Link from "next/link";
import { usePurchaseOrders } from "@/app/hooks/usePurchasing";
import ErrorMessage from "@/components/ui/ErrorMessage";
import styles from "@/components/ui/table.module.scss";
import { formatDateTime, formatDay } from "@/lib/dates";
import { DISTRIBUTOR_LABELS } from "@/lib/labels";
import PurchaseStatusBadge from "./PurchaseStatusBadge";

const HEADERS = [
  "Pedido",
  "Distribuidora",
  "FOC",
  "Creado",
  "Copias pedidas",
  "Recibidas",
  "Estado",
];

export default function PurchasesPage() {
  const { data: orders, error, isPending, refetch } = usePurchaseOrders();

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold">Recibir pedidos de la distribuidora</h1>
      {error && (
        <ErrorMessage
          title="No pudimos cargar los pedidos a la distribuidora"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {orders?.length === 0 && (
        <p>
          Aún no hay pedidos a la distribuidora. Se hacen desde{" "}
          <Link href="/foc" className="text-blue-700 underline">
            Pedir a la distribuidora
          </Link>
          .
        </p>
      )}
      {orders && orders.length > 0 && (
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
                  <td className="px-4 py-3">
                    <Link
                      href={`/purchases/${order.id}`}
                      className="font-semibold text-blue-700 underline"
                    >
                      #{order.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {DISTRIBUTOR_LABELS[order.distributor]}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatDay(order.focDate)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-4 py-3">{order.orderedCopies}</td>
                  <td className="px-4 py-3">{order.receivedCopies}</td>
                  <td className="px-4 py-3">
                    <PurchaseStatusBadge closedAt={order.closedAt} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
