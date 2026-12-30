"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useUpdateCustomer } from "@/app/hooks/useCustomers";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import { changedFields } from "@/lib/body";
import { getErrorMessage } from "@/lib/errors";
import type { CustomerDetail } from "@/types/Customer";
import { CustomerFormData, customerSchema } from "@/types/zod/CustomerFormData";
import { TRUSTED_HINT } from "../trusted";
import { cardClass } from "./card";

const toValues = ({ name, phone }: CustomerDetail): CustomerFormData => ({
  name,
  phone: phone ?? "",
});

const toBody = ({ name, phone }: CustomerFormData) => ({
  name,
  phone: phone || null,
});

export default function ProfileSection({
  customer,
}: {
  customer: CustomerDetail;
}) {
  const notify = useNotify();
  const save = useUpdateCustomer(customer.id);
  const trust = useUpdateCustomer(customer.id);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, defaultValues },
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: toValues(customer),
  });

  const onSubmit = (values: CustomerFormData) =>
    save.mutate(
      changedFields(toBody(defaultValues as CustomerFormData), toBody(values)),
      {
        onSuccess: (saved) => {
          reset(toValues(saved));
          notify("success", "Datos del cliente guardados");
        },
      },
    );

  const toggleTrusted = () =>
    trust.mutate(
      { trusted: !customer.trusted },
      {
        onSuccess: ({ trusted }) =>
          notify(
            "success",
            trusted
              ? "Ahora es cliente de confianza"
              : "Ya no es cliente de confianza",
          ),
        onError: (error) => notify("error", getErrorMessage(error)),
      },
    );

  return (
    <section className={cardClass}>
      <h2 className="mb-4 text-lg font-bold">Datos</h2>
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <fieldset disabled={save.isPending} className="flex flex-col gap-4">
          <Field
            id="name"
            label="Nombre"
            hint={
              customer.hasAccount
                ? "Lo administra el cliente desde su cuenta"
                : undefined
            }
            error={errors.name?.message}
          >
            <input
              id="name"
              readOnly={customer.hasAccount}
              {...register("name")}
              className={`${inputClass} read-only:bg-gray-100`}
            />
          </Field>
          <Field
            id="phone"
            label="Teléfono"
            hint="10 dígitos, sin espacios"
            error={errors.phone?.message}
          >
            <input
              id="phone"
              type="tel"
              maxLength={10}
              {...register("phone")}
              className={inputClass}
            />
          </Field>
          <p className="break-words">
            <span className="font-medium">Correo:</span>{" "}
            {customer.email ?? "Sin correo"}
          </p>
          {save.error && (
            <ErrorMessage title="No se guardaron los datos" error={save.error} />
          )}
          <div>
            <Button
              type="submit"
              label={save.isPending ? "Guardando..." : "Guardar"}
              disabled={save.isPending || !isDirty}
            />
          </div>
        </fieldset>
      </form>
      <div className="mt-6 border-t pt-4">
        <label className="flex items-center gap-2 font-medium">
          <input
            type="checkbox"
            role="switch"
            aria-describedby="trusted-hint"
            checked={customer.trusted}
            disabled={trust.isPending}
            onChange={toggleTrusted}
          />
          Cliente de confianza
        </label>
        <p id="trusted-hint" className="mt-1 text-sm text-gray-600">
          {TRUSTED_HINT} Al cambiarlo también cambian sus números abiertos.
        </p>
      </div>
    </section>
  );
}
