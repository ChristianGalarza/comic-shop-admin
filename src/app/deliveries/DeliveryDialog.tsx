"use client";

import { useState } from "react";
import { useCreateDelivery } from "@/app/hooks/useDeliveries";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import { DELIVERY_METHOD_LABELS } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { SHIPPING_CENTS } from "@/lib/shipping";
import type { PendingDelivery } from "@/types/Delivery";
import type { DeliveryMethod, ManualPaymentMethod } from "@/types/Order";
import ChargeFields from "./ChargeFields";
import DeliveryMethodFields, { defaultAddressId } from "./DeliveryMethodFields";

const asksShipping = ({ deliveryMethod }: { deliveryMethod: DeliveryMethod }) =>
  deliveryMethod === "SHIPPING";

const toggled = (ids: ReadonlySet<number>, id: number) => {
  const next = new Set(ids);
  if (!next.delete(id)) next.add(id);
  return next;
};

interface DeliveryDialogProps {
  box: PendingDelivery;
  onClose: () => void;
}

export default function DeliveryDialog({
  box: { customer, items, reserved },
  onClose,
}: DeliveryDialogProps) {
  const notify = useNotify();
  const createDelivery = useCreateDelivery();
  const [orderItemIds, setOrderItemIds] = useState<ReadonlySet<number>>(
    () => new Set(items.map((item) => item.orderItemId)),
  );
  const [pullItemIds, setPullItemIds] = useState<ReadonlySet<number>>(
    () => new Set(reserved.map((item) => item.pullItemId)),
  );
  const [method, setMethod] = useState<DeliveryMethod>(
    items.length > 0 && items.every(asksShipping) ? "SHIPPING" : "PICKUP",
  );
  const [addressId, setAddressId] = useState(() =>
    items.some(asksShipping) ? null : defaultAddressId(customer.addresses),
  );
  const [carrier, setCarrier] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [payment, setPayment] = useState<ManualPaymentMethod | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const isShipping = method === "SHIPPING";
  const charged = reserved.filter((item) => pullItemIds.has(item.pullItemId));
  // Un pedido con envío trae su dirección y ya lo pagó: los apartados van en el mismo paquete.
  const hasPaidShipping = items.some(
    (item) => orderItemIds.has(item.orderItemId) && asksShipping(item),
  );
  const isEmpty = orderItemIds.size === 0 && charged.length === 0;
  const needsAddress = isShipping && addressId === null && !hasPaidShipping;
  const needsPayment = charged.length > 0 && payment === null;

  const confirm = () => {
    if (isEmpty || needsAddress || needsPayment) {
      setShowErrors(true);
      return;
    }
    createDelivery.mutate(
      {
        userId: customer.id,
        method,
        ...(orderItemIds.size > 0 && { orderItemIds: [...orderItemIds] }),
        ...(charged.length > 0 &&
          payment !== null && { pullItemIds: [...pullItemIds], payment }),
        ...(isShipping
          ? {
              ...(addressId !== null && { addressId }),
              ...(carrier.trim() && { carrier: carrier.trim() }),
              ...(trackingNumber.trim() && {
                trackingNumber: trackingNumber.trim(),
              }),
            }
          : { delivered: true }),
      },
      {
        onSuccess: () => {
          notify(
            "success",
            isShipping
              ? `Envío a ${customer.name} registrado`
              : `Entrega a ${customer.name} registrada`,
          );
          onClose();
        },
      },
    );
  };

  return (
    <ConfirmDialog
      title={`Entregar a ${customer.name}`}
      confirmLabel={isShipping ? "Registrar envío" : "Entregar"}
      variant="primary"
      isPending={createDelivery.isPending}
      error={createDelivery.error}
      onClose={onClose}
      onConfirm={confirm}
    >
      <fieldset
        disabled={createDelivery.isPending}
        className="flex flex-col gap-4"
      >
        <fieldset>
          <legend className="mb-1 font-medium">Artículos</legend>
          <div className="flex flex-col gap-2">
            {items.map((item) => (
              <label key={item.orderItemId} className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1.5"
                  checked={orderItemIds.has(item.orderItemId)}
                  onChange={() =>
                    setOrderItemIds(toggled(orderItemIds, item.orderItemId))
                  }
                />
                <span className="min-w-0 break-words">
                  {item.quantity} × {item.title}{" "}
                  <span className="text-sm text-gray-600">
                    (pagado, {DELIVERY_METHOD_LABELS[item.deliveryMethod]})
                  </span>
                </span>
              </label>
            ))}
            {reserved.map((item) => (
              <label key={item.pullItemId} className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1.5"
                  checked={pullItemIds.has(item.pullItemId)}
                  onChange={() =>
                    setPullItemIds(toggled(pullItemIds, item.pullItemId))
                  }
                />
                <span className="min-w-0 break-words">
                  {item.quantity} × {item.title}{" "}
                  <span className="text-sm font-semibold text-yellow-800">
                    (cobrar {formatMoney(item.unitPriceCents * item.quantity)})
                  </span>
                </span>
              </label>
            ))}
          </div>
          {showErrors && isEmpty && (
            <p role="alert" className="mt-1 text-sm text-red-600">
              Elige al menos un artículo
            </p>
          )}
        </fieldset>
        <DeliveryMethodFields
          customerId={customer.id}
          addresses={customer.addresses}
          method={method}
          onMethodChange={setMethod}
          addressId={addressId}
          onAddressChange={setAddressId}
          allowOrderAddress={hasPaidShipping}
          error={showErrors && needsAddress ? "Elige una dirección" : undefined}
        />
        {isShipping && (
          <>
            <Field id="carrier" label="Paquetería (opcional)">
              <input
                id="carrier"
                value={carrier}
                onChange={(event) => setCarrier(event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field
              id="tracking-number"
              label="Número de guía (opcional)"
              hint="Puedes agregarlo después en el historial"
            >
              <input
                id="tracking-number"
                value={trackingNumber}
                onChange={(event) => setTrackingNumber(event.target.value)}
                className={inputClass}
              />
            </Field>
          </>
        )}
        {charged.length > 0 && (
          <ChargeFields
            subtotalCents={charged.reduce(
              (sum, item) => sum + item.unitPriceCents * item.quantity,
              0,
            )}
            shippingCents={isShipping && !hasPaidShipping ? SHIPPING_CENTS : 0}
            payment={payment}
            onPaymentChange={setPayment}
            error={
              showErrors && needsPayment ? "Elige el método de pago" : undefined
            }
          />
        )}
      </fieldset>
    </ConfirmDialog>
  );
}
