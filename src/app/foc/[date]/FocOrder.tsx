"use client";

import { useRouter } from "next/navigation";
import { memo, useCallback, useState } from "react";
import { useCreatePurchaseOrder } from "@/app/hooks/usePurchasing";
import CopiesInput, {
  COPIES_ERROR,
  parseCopies,
} from "@/app/purchases/CopiesInput";
import VariantCell from "@/app/purchases/VariantCell";
import Button from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useNotify } from "@/components/ui/Notices";
import styles from "@/components/ui/table.module.scss";
import { formatCutoff } from "@/lib/dates";
import { DISTRIBUTOR_LABELS } from "@/lib/labels";
import type { FocDetail, FocLine } from "@/types/Purchasing";

const HEADERS = [
  "Portada",
  "Pagadas",
  "Apartadas",
  "Ya pedidas",
  "Extras",
  "Total a pedir",
];

/** Lo pagado y apartado que aún no se pide; lo ya pedido va aparte. */
const demandOf = ({ paidCopies, reservedCopies }: FocLine) =>
  paidCopies + reservedCopies;

export default function FocOrder({ foc }: { foc: FocDetail }) {
  const router = useRouter();
  const notify = useNotify();
  const createOrder = useCreatePurchaseOrder();
  /** Copias para anaquel, por id de variante. */
  const [extras, setExtras] = useState<Record<number, string>>({});
  const [onlyDemand, setOnlyDemand] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const setExtra = useCallback(
    (variantId: number, value: string) =>
      setExtras((current) => ({ ...current, [variantId]: value })),
    [],
  );

  const shelf = foc.lines.map(({ variantId }) => ({
    variantId,
    shelfQty: parseCopies(extras[variantId] ?? ""),
  }));
  const isInvalid = shelf.some(({ shelfQty }) => shelfQty === null);
  const demandCopies = foc.lines.reduce((sum, line) => sum + demandOf(line), 0);
  const extraCopies = shelf.reduce(
    (sum, { shelfQty }) => sum + (shelfQty ?? 0),
    0,
  );
  const totalCopies = demandCopies + extraCopies;
  // Lo que ya lleva extras no se esconde: también se va a pedir.
  const visible = onlyDemand
    ? foc.lines.filter((line) => demandOf(line) > 0 || extras[line.variantId])
    : foc.lines;
  const isOpen = Date.parse(foc.closesAt) > Date.now();

  const closeConfirm = () => {
    setIsConfirming(false);
    createOrder.reset();
  };

  const confirm = () =>
    createOrder.mutate(
      {
        distributor: foc.distributor,
        focDate: foc.focDate,
        lines: shelf.flatMap(({ variantId, shelfQty }) =>
          shelfQty ? [{ variantId, shelfQty }] : [],
        ),
      },
      {
        onSuccess: ({ id }) => {
          notify("success", `Pedido #${id} creado`);
          router.push(`/purchases/${id}`);
        },
      },
    );

  if (foc.lines.length === 0) {
    return <p>No hay cómics publicados para esta fecha.</p>;
  }

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={onlyDemand}
            onChange={({ target }) => setOnlyDemand(target.checked)}
          />
          Ver solo lo que tiene demanda
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <p aria-live="polite">
            <strong>{totalCopies}</strong> copias a pedir ({demandCopies} de
            clientes, {extraCopies} extras)
          </p>
          <Button
            label={`Hacer pedido a ${DISTRIBUTOR_LABELS[foc.distributor]}`}
            disabled={isInvalid || totalCopies === 0}
            onClick={() => setIsConfirming(true)}
          />
        </div>
      </div>
      {isInvalid && (
        <p role="alert" className="mb-4 text-sm text-red-600">
          {COPIES_ERROR}
        </p>
      )}
      {visible.length === 0 ? (
        <p>Nadie ha pagado ni apartado copias que falte pedir.</p>
      ) : (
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
              {visible.map((line) => (
                <FocRow
                  key={line.variantId}
                  line={line}
                  extra={extras[line.variantId] ?? ""}
                  onExtraChange={setExtra}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isConfirming && (
        <ConfirmDialog
          title={`Hacer pedido a ${DISTRIBUTOR_LABELS[foc.distributor]}`}
          confirmLabel="Hacer pedido"
          variant="primary"
          isPending={createOrder.isPending}
          error={createOrder.error}
          onClose={closeConfirm}
          onConfirm={confirm}
        >
          <p>
            Pedirás <strong>{totalCopies} copias</strong> a{" "}
            {DISTRIBUTOR_LABELS[foc.distributor]}: {demandCopies} de clientes y{" "}
            {extraCopies} extras. Los extras se podrán vender desde ahora.
          </p>
          {(isOpen || foc.pendingPayments > 0) && (
            <div className="mt-4 flex flex-col gap-2 rounded-lg border border-yellow-300 bg-yellow-50 p-4 text-yellow-900">
              {isOpen && (
                <p>
                  Los clientes todavía pueden reservar (cierra el{" "}
                  {formatCutoff(foc.closesAt)}). Lo que se venda después
                  necesitará otro pedido.
                </p>
              )}
              {foc.pendingPayments > 0 && (
                <p>
                  {foc.pendingPayments === 1
                    ? "Hay 1 pedido con pago sin confirmar. Si se paga después, necesitará otro pedido."
                    : `Hay ${foc.pendingPayments} pedidos con pago sin confirmar. Los que se paguen después necesitarán otro pedido.`}
                </p>
              )}
            </div>
          )}
        </ConfirmDialog>
      )}
    </section>
  );
}

interface FocRowProps {
  line: FocLine;
  extra: string;
  onExtraChange: (variantId: number, value: string) => void;
}

/** Una semana trae cientos de portadas: al escribir solo se vuelve a pintar su fila. */
const FocRow = memo(function FocRow({
  line,
  extra,
  onExtraChange,
}: FocRowProps) {
  return (
    <tr className="transition hover:bg-gray-100">
      <td className="min-w-64 px-4 py-3">
        <VariantCell line={line} />
      </td>
      <td className="px-4 py-3">{line.paidCopies}</td>
      <td className="px-4 py-3">{line.reservedCopies}</td>
      <td className="px-4 py-3">{line.alreadyOrdered}</td>
      <td className="px-4 py-3">
        <CopiesInput
          aria-label={`Extras de ${line.title}, ${line.variantName}`}
          value={extra}
          onChange={(value) => onExtraChange(line.variantId, value)}
        />
      </td>
      <td className="px-4 py-3 font-semibold">
        {demandOf(line) + (parseCopies(extra) ?? 0)}
      </td>
    </tr>
  );
});
