"use client";

import Link from "next/link";
import { useState } from "react";
import {
  useCancelOrder,
  useMarkRefundDone,
  useUpdateOrderStatus,
} from "@/app/hooks/useOrders";
import Button from "@/components/ui/buttons/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import type { AdminOrder, PaymentMethod } from "@/types/Order";

const NEXT_STATUS = {
  PAID: {
    status: "SHIPPED",
    label: "Marcar como enviado",
    done: "Pedido marcado como enviado",
  },
  SHIPPED: {
    status: "DELIVERED",
    label: "Marcar como entregado",
    done: "Pedido marcado como entregado",
  },
} as const;

/** Solo la tarjeta se reembolsa sola. */
const MANUAL_REFUND_ORIGIN: Record<Exclude<PaymentMethod, "CARD">, string> = {
  OXXO: "Se pagó en OXXO",
  TRANSFER: "Se pagó por transferencia",
  CASH: "Se pagó en efectivo",
};

const cancelConsequence = ({ status, paymentMethod }: AdminOrder) => {
  if (status === "PAID") {
    return paymentMethod === null || paymentMethod === "CARD"
      ? "Se reembolsará el total a la tarjeta del cliente."
      : `${MANUAL_REFUND_ORIGIN[paymentMethod]}, que no permite reembolsos automáticos: tendrás que devolver el dinero por tu cuenta y marcar el reembolso como hecho.`;
  }
  return paymentMethod === "OXXO"
    ? "El cliente ya tiene una ficha de OXXO. Si la paga, tendrás que devolverle el dinero por tu cuenta."
    : "Todavía no se ha cobrado nada.";
};

type NextStatus = (typeof NEXT_STATUS)[keyof typeof NEXT_STATUS];

/**
 * Guarda el paso elegido: si el pedido cambia mientras el diálogo está abierto,
 * se confirma lo que se leyó y se conserva el error de la API.
 */
type OpenDialog = "cancel" | "refund" | NextStatus | null;

export default function OrderActions({ order }: { order: AdminOrder }) {
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState<string>();
  const notify = useNotify();
  const updateStatus = useUpdateOrderStatus(order.id);
  const cancelOrder = useCancelOrder(order.id);
  const markRefundDone = useMarkRefundDone(order.id);

  // Lo que se recoge en la tienda no se envía: se entrega en mano desde Entregas.
  const isPickupPending =
    order.status === "PAID" && order.deliveryMethod === "PICKUP";
  const next =
    (order.status === "PAID" && !isPickupPending) || order.status === "SHIPPED"
      ? NEXT_STATUS[order.status]
      : null;
  // La API no cancela un pedido que ya se entregó en parte.
  const canCancel =
    order.status === "PENDING" ||
    (order.status === "PAID" &&
      order.items.every(({ delivery }) => delivery === null));
  const needsRefund = order.refundStatus === "MANUAL_PENDING";

  const close = () => {
    setDialog(null);
    updateStatus.reset();
    cancelOrder.reset();
    markRefundDone.reset();
  };

  const succeed = (message: string) => () => {
    notify("success", message);
    close();
  };

  const confirmCancel = () => {
    const trimmed = reason.trim();
    if (!trimmed) {
      setReasonError("Escribe el motivo");
      return;
    }
    setReasonError(undefined);
    cancelOrder.mutate(trimmed, { onSuccess: succeed("Pedido cancelado") });
  };

  return (
    <>
      {isPickupPending && (
        <p>
          El cliente lo recoge en la tienda. Regístralo en{" "}
          <Link href="/deliveries" className="text-blue-700 underline">
            Entregas
          </Link>{" "}
          cuando se lo lleve.
        </p>
      )}
      {(next || canCancel || needsRefund) && (
        <div className="flex flex-wrap gap-3">
          {next && (
            <Button label={next.label} onClick={() => setDialog(next)} />
          )}
          {needsRefund && (
            <Button
              label="Marcar reembolso como hecho"
              onClick={() => setDialog("refund")}
            />
          )}
          {canCancel && (
            <Button
              label="Cancelar pedido"
              variant="danger"
              onClick={() => setDialog("cancel")}
            />
          )}
        </div>
      )}

      {dialog !== null && typeof dialog === "object" && (
        <ConfirmDialog
          title={dialog.label}
          confirmLabel={dialog.label}
          variant="primary"
          isPending={updateStatus.isPending}
          error={updateStatus.error}
          onClose={close}
          onConfirm={() =>
            updateStatus.mutate(dialog.status, {
              onSuccess: succeed(dialog.done),
            })
          }
        >
          <p>El cliente verá el nuevo estado. No se puede deshacer.</p>
          {dialog.status === "SHIPPED" && (
            <p className="mt-2">
              La paquetería y la guía se registran en Entregas.
            </p>
          )}
        </ConfirmDialog>
      )}
      {dialog === "refund" && (
        <ConfirmDialog
          title="Marcar reembolso como hecho"
          confirmLabel="Ya devolví el dinero"
          variant="primary"
          isPending={markRefundDone.isPending}
          error={markRefundDone.error}
          onClose={close}
          onConfirm={() =>
            markRefundDone.mutate(undefined, {
              onSuccess: succeed("Reembolso marcado como hecho"),
            })
          }
        >
          <p>
            Confirma solo si ya devolviste el dinero al cliente. El panel no
            hace ninguna transferencia.
          </p>
        </ConfirmDialog>
      )}
      {dialog === "cancel" && (
        <ConfirmDialog
          title="Cancelar pedido"
          confirmLabel="Cancelar pedido"
          isPending={cancelOrder.isPending}
          error={cancelOrder.error}
          onClose={close}
          onConfirm={confirmCancel}
        >
          <p className="mb-4">{cancelConsequence(order)}</p>
          <Field id="reason" label="Motivo" error={reasonError}>
            <textarea
              id="reason"
              rows={3}
              maxLength={500}
              value={reason}
              disabled={cancelOrder.isPending}
              onChange={(event) => setReason(event.target.value)}
              className={inputClass}
            />
          </Field>
        </ConfirmDialog>
      )}
    </>
  );
}
