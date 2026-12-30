"use client";

import Link from "next/link";
import { usePurchaseOrder } from "@/app/hooks/usePurchasing";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { formatDateTime, formatDay } from "@/lib/dates";
import { DISTRIBUTOR_LABELS } from "@/lib/labels";
import PurchaseStatusBadge from "../PurchaseStatusBadge";
import ExportButtons from "./ExportButtons";
import ReceiveSection from "./ReceiveSection";

export default function PurchaseDetail({ id }: { id: number }) {
  const { data: order, error, isPending, refetch } = usePurchaseOrder(id);

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <Link href="/purchases" className="text-blue-700 underline">
        ← Recibir pedidos
      </Link>
      {error && (
        <ErrorMessage
          title="No pudimos cargar el pedido a la distribuidora"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p className="mt-4">Cargando...</p>}
      {order && (
        <div className="mt-4 flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold">
                  Pedido a {DISTRIBUTOR_LABELS[order.distributor]} #{order.id}
                </h1>
                <PurchaseStatusBadge closedAt={order.closedAt} />
              </div>
              <p className="mt-1 text-sm text-gray-600">
                FOC del {formatDay(order.focDate)} · Creado el{" "}
                {formatDateTime(order.createdAt)}
                {order.closedAt &&
                  ` · Cerrado el ${formatDateTime(order.closedAt)}`}
              </p>
              <p className="mt-1">
                {order.receivedCopies} de {order.orderedCopies} copias recibidas
              </p>
            </div>
            <ExportButtons orderId={order.id} />
          </div>
          <ReceiveSection order={order} />
        </div>
      )}
    </main>
  );
}
