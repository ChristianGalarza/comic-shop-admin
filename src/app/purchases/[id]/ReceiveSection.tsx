"use client";

import Link from "next/link";
import { useState } from "react";
import { useReceivePurchaseOrder } from "@/app/hooks/usePurchasing";
import Button from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useNotify } from "@/components/ui/Notices";
import styles from "@/components/ui/table.module.scss";
import type { PurchaseOrderDetail, Shortage } from "@/types/Purchasing";
import CopiesInput, { COPIES_ERROR, parseCopies } from "../CopiesInput";
import VariantCell from "../VariantCell";

export default function ReceiveSection({
  order,
}: {
  order: PurchaseOrderDetail;
}) {
  const notify = useNotify();
  const receive = useReceivePurchaseOrder(order.id);
  /** Lo que llega ahora, por id de línea. */
  const [arriving, setArriving] = useState<Record<number, string>>({});
  const [isClosing, setIsClosing] = useState(false);
  const [shortages, setShortages] = useState<Shortage[] | null>(null);

  const isOpen = order.closedAt === null;
  const lines = order.lines.map((line) => ({
    line,
    missing: Math.max(0, line.demandQty + line.shelfQty - line.receivedQty),
    quantity: parseCopies(arriving[line.id] ?? ""),
  }));
  const isInvalid = lines.some(({ quantity }) => quantity === null);
  const arrivingCopies = lines.reduce(
    (sum, { quantity }) => sum + (quantity ?? 0),
    0,
  );
  const missingCopies = lines.reduce((sum, { missing }) => sum + missing, 0);
  const missingAfter = lines.reduce(
    (sum, { missing, quantity }) => sum + Math.max(0, missing - (quantity ?? 0)),
    0,
  );

  const fillMissing = () =>
    setArriving(
      Object.fromEntries(
        lines
          .filter(({ missing }) => missing > 0)
          .map(({ line, missing }) => [line.id, String(missing)]),
      ),
    );

  const submit = (close: boolean) =>
    receive.mutate(
      {
        lines: lines.flatMap(({ line, quantity }) =>
          quantity ? [{ lineId: line.id, quantity }] : [],
        ),
        close,
      },
      {
        onSuccess: (result) => {
          setArriving({});
          setIsClosing(false);
          if (close) setShortages(result.shortages);
          notify("success", close ? "Pedido cerrado" : "Recibidos guardados");
        },
      },
    );

  const closeDialog = () => {
    setIsClosing(false);
    receive.reset();
  };

  return (
    <>
      {shortages && <Shortages shortages={shortages} />}

      <section>
        {isOpen && (
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Button
              label="Llegó todo"
              variant="secondary"
              disabled={receive.isPending || missingCopies === 0}
              onClick={fillMissing}
            />
            <Button
              label={
                receive.isPending && !isClosing
                  ? "Guardando..."
                  : "Guardar recibidos"
              }
              disabled={receive.isPending || isInvalid || arrivingCopies === 0}
              onClick={() => submit(false)}
            />
            <Button
              label="Cerrar pedido"
              variant="danger"
              disabled={receive.isPending || isInvalid}
              onClick={() => {
                receive.reset();
                setIsClosing(true);
              }}
            />
            <p className="text-sm text-gray-600">
              Escribe solo lo que llega ahora: se suma a lo ya recibido.
            </p>
          </div>
        )}
        {isInvalid && (
          <p role="alert" className="mb-4 text-sm text-red-600">
            {COPIES_ERROR}
          </p>
        )}
        {receive.error && !isClosing && (
          <ErrorMessage
            title="No se guardaron los recibidos"
            error={receive.error}
          />
        )}
        <div className="overflow-x-auto rounded-lg shadow-md">
          <table className={`${styles.table} w-full`}>
            <thead className="bg-gray-800 text-sm uppercase text-white">
              <tr>
                <th className="px-4 py-3 text-left">Portada</th>
                <th className="px-4 py-3 text-left">Pedidas</th>
                <th className="px-4 py-3 text-left">Recibidas</th>
                <th className="px-4 py-3 text-left">Faltan</th>
                {isOpen && (
                  <th className="px-4 py-3 text-left">Llegan ahora</th>
                )}
              </tr>
            </thead>
            <tbody>
              {lines.map(({ line, missing, quantity }) => (
                <tr key={line.id} className="transition hover:bg-gray-100">
                  <td className="min-w-64 px-4 py-3">
                    <VariantCell line={line} />
                  </td>
                  <td className="px-4 py-3">
                    <p>{line.demandQty + line.shelfQty}</p>
                    <p className="whitespace-nowrap text-sm text-gray-600">
                      {line.demandQty} de clientes, {line.shelfQty} extras
                    </p>
                  </td>
                  <td className="px-4 py-3">{line.receivedQty}</td>
                  <td
                    className={`px-4 py-3 ${missing > 0 ? "font-semibold text-red-700" : ""}`}
                  >
                    {missing}
                  </td>
                  {isOpen && (
                    <td className="px-4 py-3">
                      <CopiesInput
                        aria-label={`Copias que llegan de ${line.title}, ${line.variantName}`}
                        value={arriving[line.id] ?? ""}
                        disabled={receive.isPending}
                        onChange={(value) =>
                          setArriving((current) => ({
                            ...current,
                            [line.id]: value,
                          }))
                        }
                      />
                      {quantity !== null && quantity > missing && (
                        <p className="mt-1 text-sm text-gray-600">
                          {quantity - missing} de más: van al stock
                        </p>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {isClosing && (
        <ConfirmDialog
          title="Cerrar pedido al proveedor"
          confirmLabel="Cerrar pedido"
          isPending={receive.isPending}
          error={receive.error}
          onClose={closeDialog}
          onConfirm={() => submit(true)}
        >
          {arrivingCopies > 0 && (
            <p className="mb-3">
              Se registrarán {arrivingCopies} copias que llegan ahora.
            </p>
          )}
          <p>
            {missingAfter > 0
              ? `${missingAfter === 1 ? "Falta 1 copia y se dará por perdida" : `Faltan ${missingAfter} copias y se darán por perdidas`}. Al cerrar verás a qué clientes afecta.`
              : "Llegó todo lo que se pidió."}
          </p>
          <p className="mt-3 font-semibold">
            Ya no podrás registrar más copias de este pedido.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}

function Shortages({ shortages }: { shortages: Shortage[] }) {
  if (shortages.length === 0) {
    return (
      <p role="status" className="rounded-lg bg-green-100 p-4 text-green-800">
        El pedido quedó cerrado sin faltantes.
      </p>
    );
  }
  return (
    <section
      aria-label="Faltantes"
      className="rounded-2xl bg-white p-4 shadow-xl sm:p-6"
    >
      <h2 className="text-lg font-bold">Faltantes</h2>
      <p className="mb-4 text-sm text-gray-600">
        Lo de tus clientes vuelve a «por pedir» en su cierre FOC. Pídelo de
        nuevo o, si ya no hay, cancela el pedido para reembolsarlo completo.
        Anota a quién avisar: esta lista no se vuelve a mostrar.
      </p>
      <ul className="flex flex-col divide-y divide-gray-200">
        {shortages.map((shortage) => (
          <li key={shortage.title} className="py-3 first:pt-0 last:pb-0">
            <p className="font-semibold">
              {shortage.title}:{" "}
              {shortage.missing === 1
                ? "falta 1 copia"
                : `faltan ${shortage.missing} copias`}
            </p>
            {shortage.customers.length === 0 ? (
              <p className="text-sm text-gray-600">
                No afecta a ningún cliente.
              </p>
            ) : (
              <ul className="mt-1 flex flex-col gap-1">
                {shortage.customers.map((customer, index) => (
                  <li key={index}>
                    {customer.name}
                    {customer.phone && ` · ${customer.phone}`} ·{" "}
                    {customer.orderId === null ? (
                      "Apartado sin pagar"
                    ) : (
                      <Link
                        href={`/orders/${customer.orderId}`}
                        target="_blank"
                        className="text-blue-700 underline"
                      >
                        Pedido #{customer.orderId}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
