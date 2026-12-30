"use client";

import { useState } from "react";
import ChargeFields from "@/app/deliveries/ChargeFields";
import DeliveryMethodFields, {
  defaultAddressId,
} from "@/app/deliveries/DeliveryMethodFields";
import { usePayPullItems } from "@/app/hooks/useCustomers";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useNotify } from "@/components/ui/Notices";
import { formatMoney } from "@/lib/money";
import { SHIPPING_CENTS } from "@/lib/shipping";
import type { CustomerDetail } from "@/types/Customer";
import type { DeliveryMethod, ManualPaymentMethod } from "@/types/Order";
import type { PullItem } from "@/types/PullList";

interface PayDialogProps {
  customer: CustomerDetail;
  items: PullItem[];
  onClose: () => void;
}

export default function PayDialog({
  customer: { id, addresses },
  items,
  onClose,
}: PayDialogProps) {
  const notify = useNotify();
  const pay = usePayPullItems(id);
  const [payment, setPayment] = useState<ManualPaymentMethod | null>(null);
  const [method, setMethod] = useState<DeliveryMethod>("PICKUP");
  const [addressId, setAddressId] = useState(() => defaultAddressId(addresses));
  const [showErrors, setShowErrors] = useState(false);

  const needsAddress = method === "SHIPPING" && addressId === null;

  const confirm = () => {
    if (payment === null || needsAddress) {
      setShowErrors(true);
      return;
    }
    pay.mutate(
      {
        itemIds: items.map((item) => item.id),
        method: payment,
        deliveryMethod: method,
        ...(method === "SHIPPING" &&
          addressId !== null && { addressId }),
      },
      {
        onSuccess: ({ orderId }) => {
          notify("success", `Pago registrado en el pedido #${orderId}`);
          onClose();
        },
      },
    );
  };

  return (
    <ConfirmDialog
      title="Registrar pago"
      confirmLabel="Ya recibí el pago"
      variant="primary"
      isPending={pay.isPending}
      error={pay.error}
      onClose={onClose}
      onConfirm={confirm}
    >
      <fieldset disabled={pay.isPending} className="flex flex-col gap-4">
        <ul className="flex flex-col gap-1">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4">
              <span className="min-w-0 break-words">
                {item.quantity} × {item.product.title}
              </span>
              <span className="whitespace-nowrap">
                {formatMoney(item.unitPriceCents * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <DeliveryMethodFields
          customerId={id}
          addresses={addresses}
          method={method}
          onMethodChange={setMethod}
          addressId={addressId}
          onAddressChange={setAddressId}
          error={
            showErrors && needsAddress ? "Elige una dirección" : undefined
          }
        />
        <ChargeFields
          subtotalCents={items.reduce(
            (sum, item) => sum + item.unitPriceCents * item.quantity,
            0,
          )}
          shippingCents={method === "SHIPPING" ? SHIPPING_CENTS : 0}
          payment={payment}
          onPaymentChange={setPayment}
          error={
            showErrors && payment === null
              ? "Elige el método de pago"
              : undefined
          }
        />
      </fieldset>
    </ConfirmDialog>
  );
}
