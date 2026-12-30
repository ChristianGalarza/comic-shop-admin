"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAddAddress } from "@/app/hooks/useCustomers";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/buttons/Button";
import Dialog from "@/components/ui/Dialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import type { CustomerDetail } from "@/types/Customer";
import {
  AddressFormData,
  addressSchema,
  toCreateAddressBody,
} from "@/types/zod/AddressFormData";
import { cardClass } from "./card";

export default function AddressesSection({
  customer,
}: {
  customer: CustomerDetail;
}) {
  const [isAdding, setIsAdding] = useState(false);

  return (
    <section className={cardClass}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Direcciones</h2>
        <Button
          label="Agregar dirección"
          variant="secondary"
          size="sm"
          onClick={() => setIsAdding(true)}
        />
      </div>
      {customer.addresses.length === 0 ? (
        <p>No tiene direcciones guardadas.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-gray-200">
          {customer.addresses.map((address) => (
            <li key={address.id} className="py-3 first:pt-0 last:pb-0">
              <address className="break-words not-italic">
                <p className="font-semibold">
                  {address.recipientName}{" "}
                  {address.isDefault && (
                    <Badge label="Predeterminada" tone="blue" />
                  )}
                </p>
                <p>{address.street}</p>
                <p>
                  {address.city}, {address.state}, C.P. {address.zipCode}
                </p>
                <p>Tel. {address.phone}</p>
                {address.references && (
                  <p className="text-gray-600">
                    Referencias: {address.references}
                  </p>
                )}
              </address>
            </li>
          ))}
        </ul>
      )}
      {isAdding && (
        <AddressForm customer={customer} onClose={() => setIsAdding(false)} />
      )}
    </section>
  );
}

const TEXT_FIELDS = [
  { name: "recipientName", label: "Quién recibe", type: "text" },
  { name: "phone", label: "Teléfono (10 dígitos)", type: "tel" },
  { name: "street", label: "Calle, número y colonia", type: "text" },
  { name: "city", label: "Ciudad o municipio", type: "text" },
  { name: "state", label: "Estado", type: "text" },
  { name: "zipCode", label: "Código postal", type: "text" },
] as const;

function AddressForm({
  customer,
  onClose,
}: {
  customer: CustomerDetail;
  onClose: () => void;
}) {
  const notify = useNotify();
  const addAddress = useAddAddress(customer.id);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      recipientName: customer.name,
      phone: customer.phone ?? "",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      references: "",
      isDefault: customer.addresses.length === 0,
    },
  });

  const onSubmit = (values: AddressFormData) =>
    addAddress.mutate(toCreateAddressBody(values), {
      onSuccess: () => {
        notify("success", "Dirección agregada");
        onClose();
      },
    });

  return (
    <Dialog
      title="Agregar dirección"
      isPending={addAddress.isPending}
      onClose={onClose}
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <fieldset
          disabled={addAddress.isPending}
          className="flex flex-col gap-4"
        >
          {TEXT_FIELDS.map(({ name, label, type }) => (
            <Field
              key={name}
              id={`address-${name}`}
              label={label}
              error={errors[name]?.message}
            >
              <input
                id={`address-${name}`}
                type={type}
                {...register(name)}
                className={inputClass}
              />
            </Field>
          ))}
          <Field
            id="address-references"
            label="Referencias (opcional)"
            error={errors.references?.message}
          >
            <textarea
              id="address-references"
              rows={2}
              {...register("references")}
              className={inputClass}
            />
          </Field>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register("isDefault")} />
            Usar como predeterminada
          </label>
          {addAddress.error && <ErrorMessage error={addAddress.error} />}
          <div className="flex justify-end gap-3">
            <Button label="Volver" variant="secondary" onClick={onClose} />
            <Button
              type="submit"
              label={addAddress.isPending ? "Guardando..." : "Guardar"}
            />
          </div>
        </fieldset>
      </form>
    </Dialog>
  );
}
