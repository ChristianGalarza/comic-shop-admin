"use client";

import Link from "next/link";
import { useFocWeeks } from "@/app/hooks/usePurchasing";
import Badge, { type BadgeTone } from "@/components/ui/Badge";
import ErrorMessage from "@/components/ui/ErrorMessage";
import styles from "@/components/ui/table.module.scss";
import { formatCutoffDay, formatDay, storeToday } from "@/lib/dates";
import { DISTRIBUTOR_LABELS } from "@/lib/labels";
import type { FocWeek } from "@/types/Purchasing";

const HEADERS = [
  "FOC",
  "Distribuidora",
  "Clientes reservan hasta",
  "Por pedir",
  "Sin pagar",
  "Estado",
  "Pedidos hechos",
];

const isPast = (week: FocWeek) => week.focDate < storeToday();

/** Qué le toca hacer a la tienda en ese cierre. */
function status(week: FocWeek): { label: string; tone: BadgeTone } {
  if (week.pendingCopies > 0 && isPast(week)) {
    return { label: "FOC vencido con copias sin pedir", tone: "red" };
  }
  if (isPast(week)) {
    return week.purchaseOrders.length > 0
      ? { label: "Pedido", tone: "green" }
      : { label: "No se pidió", tone: "gray" };
  }
  if (Date.parse(week.closesAt) > Date.now()) {
    return { label: "Clientes reservando", tone: "blue" };
  }
  if (week.pendingCopies > 0) return { label: "Haz el pedido", tone: "yellow" };
  return week.purchaseOrders.length > 0
    ? { label: "Pedido", tone: "green" }
    : { label: "Sin reservas", tone: "gray" };
}

export default function FocPage() {
  const { data: weeks, error, isPending, refetch } = useFocWeeks();
  const current = weeks?.filter(
    (week) => !isPast(week) || week.pendingCopies > 0,
  );
  const previous = weeks?.filter(
    (week) => isPast(week) && week.pendingCopies === 0,
  );

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Pedir a la distribuidora</h1>
      <div className="mb-6 mt-2 max-w-prose text-gray-600">
        <p>Cada semana cierra en dos fechas:</p>
        <ol className="ml-5 list-decimal">
          <li>
            <strong>Fecha límite para clientes</strong>: hasta cuándo pueden
            reservar.
          </li>
          <li>
            <strong>FOC</strong>: último día para que tú pidas a la
            distribuidora. Haz el pedido entre una y otra.
          </li>
        </ol>
      </div>
      {error && (
        <ErrorMessage
          title="No pudimos cargar los cierres"
          error={error}
          onRetry={refetch}
        />
      )}
      {isPending && <p>Cargando...</p>}
      {current?.length === 0 && (
        <p>
          No hay cierres pendientes. Aparecen al agregar cómics desde{" "}
          <Link href="/imports" className="text-blue-700 underline">
            Importar catálogo
          </Link>
          .
        </p>
      )}
      {current && current.length > 0 && <WeeksTable weeks={current} />}
      {previous && previous.length > 0 && (
        <details className="mt-6">
          <summary className="mb-3 cursor-pointer font-medium">
            Cierres de los últimos 30 días ({previous.length})
          </summary>
          <WeeksTable weeks={previous} />
        </details>
      )}
    </main>
  );
}

function WeeksTable({ weeks }: { weeks: FocWeek[] }) {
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
              <td className="px-4 py-3">{formatCutoffDay(week.closesAt)}</td>
              <td className="px-4 py-3">{week.pendingCopies}</td>
              <td className="px-4 py-3">{week.unpaidCopies}</td>
              <td className="px-4 py-3">
                <Badge {...status(week)} />
              </td>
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
