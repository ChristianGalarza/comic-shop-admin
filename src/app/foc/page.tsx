"use client";

import Link from "next/link";
import { useFocWeeks } from "@/app/hooks/usePurchasing";
import Badge from "@/components/ui/Badge";
import ErrorMessage from "@/components/ui/ErrorMessage";
import styles from "@/components/ui/table.module.scss";
import { formatCutoff, formatDay } from "@/lib/dates";
import { DISTRIBUTOR_LABELS } from "@/lib/labels";
import type { FocWeek } from "@/types/Purchasing";

const HEADERS = [
  "Fecha FOC",
  "Distribuidora",
  "Corte de la tienda",
  "Por pedir",
  "Sin pagar",
  "Pedidos al proveedor",
];

export default function FocPage() {
  const { data: weeks, error, isPending, refetch } = useFocWeeks();

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Cierre FOC</h1>
      <p className="mb-6 mt-1 text-gray-600">
        El FOC es el último día para pedirle a la distribuidora. Pide cuando
        pase el corte de la tienda.
      </p>
      {error && (
        <ErrorMessage
          title="No pudimos cargar las semanas"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {weeks?.length === 0 && (
        <p>
          No hay semanas por cerrar. Aparecen al agregar cómics del catálogo a
          la tienda.
        </p>
      )}
      {weeks && weeks.length > 0 && <WeeksTable weeks={weeks} />}
    </main>
  );
}

function WeeksTable({ weeks }: { weeks: FocWeek[] }) {
  const now = Date.now();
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
          {weeks.map((week) => (
            <tr
              key={`${week.focDate}-${week.distributor}`}
              className="transition hover:bg-gray-100"
            >
              <td className="whitespace-nowrap px-4 py-3">
                <Link
                  href={`/foc/${week.focDate}?distributor=${week.distributor}`}
                  className="font-semibold text-blue-700 underline"
                >
                  {formatDay(week.focDate)}
                </Link>
              </td>
              <td className="px-4 py-3">
                {DISTRIBUTOR_LABELS[week.distributor]}
              </td>
              <td className="px-4 py-3">
                <p>{formatCutoff(week.closesAt)}</p>
                {Date.parse(week.closesAt) < now ? (
                  <Badge label="Ya cerró" tone="gray" />
                ) : (
                  <Badge label="Abierto" tone="green" />
                )}
              </td>
              <td className="px-4 py-3">{week.pendingCopies}</td>
              <td className="px-4 py-3">{week.unpaidCopies}</td>
              <td className="px-4 py-3">
                {week.purchaseOrders.length === 0
                  ? "—"
                  : week.purchaseOrders.map(({ id, closedAt }) => (
                      <Link
                        key={id}
                        href={`/purchases/${id}`}
                        className="mr-3 whitespace-nowrap text-blue-700 underline"
                      >
                        #{id} ({closedAt ? "cerrado" : "por recibir"})
                      </Link>
                    ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
