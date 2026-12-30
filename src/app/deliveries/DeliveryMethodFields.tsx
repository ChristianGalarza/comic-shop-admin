import Link from "next/link";
import Field, { inputClass } from "@/components/ui/Field";
import { DELIVERY_METHOD_LABELS } from "@/lib/labels";
import type { Address } from "@/types/Customer";
import type { DeliveryMethod } from "@/types/Order";

const METHODS: DeliveryMethod[] = ["PICKUP", "SHIPPING"];

interface DeliveryMethodFieldsProps {
  customerId: string;
  addresses: Address[];
  method: DeliveryMethod;
  onMethodChange: (method: DeliveryMethod) => void;
  /** `null`: sin elegir, o la dirección del pedido cuando se permite. */
  addressId: number | null;
  onAddressChange: (addressId: number | null) => void;
  allowOrderAddress?: boolean;
  error?: string;
}

export default function DeliveryMethodFields({
  customerId,
  addresses,
  method,
  onMethodChange,
  addressId,
  onAddressChange,
  allowOrderAddress = false,
  error,
}: DeliveryMethodFieldsProps) {
  return (
    <>
      <fieldset>
        <legend className="mb-1 font-medium">Entrega</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {METHODS.map((option) => (
            <label key={option} className="flex items-center gap-2">
              <input
                type="radio"
                name="delivery-method"
                checked={method === option}
                onChange={() => onMethodChange(option)}
              />
              {DELIVERY_METHOD_LABELS[option]}
            </label>
          ))}
        </div>
      </fieldset>
      {method === "SHIPPING" && (
        <Field id="delivery-address" label="Dirección" error={error}>
          {addresses.length === 0 && !allowOrderAddress ? (
            <p id="delivery-address">
              No tiene direcciones.{" "}
              <Link
                href={`/customers/${customerId}`}
                className="text-blue-700 underline"
              >
                Agrégala en su ficha
              </Link>
            </p>
          ) : (
            <select
              id="delivery-address"
              value={addressId ?? ""}
              onChange={({ target }) =>
                onAddressChange(target.value ? Number(target.value) : null)
              }
              className={inputClass}
            >
              <option value="" disabled={!allowOrderAddress}>
                {allowOrderAddress
                  ? "La dirección de su pedido"
                  : "Selecciona una dirección..."}
              </option>
              {addresses.map((address) => (
                <option key={address.id} value={address.id}>
                  {address.recipientName}: {address.street}, {address.city},{" "}
                  {address.state}, C.P. {address.zipCode}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
    </>
  );
}

export const defaultAddressId = (addresses: Address[]): number | null =>
  (addresses.find(({ isDefault }) => isDefault) ?? addresses[0])?.id ?? null;
