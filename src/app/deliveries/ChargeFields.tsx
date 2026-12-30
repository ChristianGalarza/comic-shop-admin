import Field, { inputClass } from "@/components/ui/Field";
import { PAYMENT_METHOD_LABELS } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import type { ManualPaymentMethod } from "@/types/Order";

const METHODS: ManualPaymentMethod[] = ["CASH", "TRANSFER"];

interface ChargeFieldsProps {
  subtotalCents: number;
  shippingCents: number;
  payment: ManualPaymentMethod | null;
  onPaymentChange: (payment: ManualPaymentMethod) => void;
  error?: string;
}

export default function ChargeFields({
  subtotalCents,
  shippingCents,
  payment,
  onPaymentChange,
  error,
}: ChargeFieldsProps) {
  return (
    <>
      <Field id="payment-method" label="Método de pago" error={error}>
        <select
          id="payment-method"
          value={payment ?? ""}
          onChange={({ target }) =>
            onPaymentChange(target.value as ManualPaymentMethod)
          }
          className={inputClass}
        >
          <option value="" disabled>
            Selecciona cómo pagó...
          </option>
          {METHODS.map((method) => (
            <option key={method} value={method}>
              {PAYMENT_METHOD_LABELS[method]}
            </option>
          ))}
        </select>
      </Field>
      <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-t pt-4 text-right">
        {shippingCents > 0 && (
          <>
            <dt>Cómics</dt>
            <dd>{formatMoney(subtotalCents)}</dd>
            <dt>Envío</dt>
            <dd>{formatMoney(shippingCents)}</dd>
          </>
        )}
        <dt className="font-bold">Total a cobrar</dt>
        <dd className="font-bold">
          {formatMoney(subtotalCents + shippingCents)}
        </dd>
      </dl>
    </>
  );
}
