"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useCreateCustomer } from "@/app/hooks/useCustomers";
import Button from "@/components/ui/buttons/Button";
import Dialog from "@/components/ui/Dialog";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import {
  NewCustomerFormData,
  newCustomerSchema,
  toCreateCustomerBody,
} from "@/types/zod/CustomerFormData";
import { TRUSTED_HINT } from "./trusted";

export default function NewCustomerForm({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const notify = useNotify();
  const createCustomer = useCreateCustomer();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewCustomerFormData>({
    resolver: zodResolver(newCustomerSchema),
    defaultValues: { name: "", phone: "", email: "", trusted: false },
  });

  const onSubmit = (values: NewCustomerFormData) =>
    createCustomer.mutate(toCreateCustomerBody(values), {
      onSuccess: ({ id, name }) => {
        notify("success", `Cliente "${name}" guardado`);
        router.push(`/customers/${id}`);
      },
    });

  return (
    <Dialog
      title="Agregar cliente"
      isPending={createCustomer.isPending}
      onClose={onClose}
    >
      <p className="mb-4 text-sm text-gray-600">
        Para clientes sin cuenta en la tienda, como los que piden por WhatsApp.
      </p>
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <fieldset
          disabled={createCustomer.isPending}
          className="flex flex-col gap-4"
        >
          <Field id="name" label="Nombre" error={errors.name?.message}>
            <input id="name" {...register("name")} className={inputClass} />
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
          <Field
            id="email"
            label="Correo (opcional)"
            error={errors.email?.message}
          >
            <input
              id="email"
              type="email"
              {...register("email")}
              className={inputClass}
            />
          </Field>
          <div>
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                aria-describedby="trusted-hint"
                {...register("trusted")}
              />
              Cliente de confianza
            </label>
            <p id="trusted-hint" className="mt-1 text-sm text-gray-600">
              {TRUSTED_HINT}
            </p>
          </div>
          {createCustomer.error && (
            <ErrorMessage error={createCustomer.error} />
          )}
          <div className="flex justify-end gap-3">
            <Button label="Volver" variant="secondary" onClick={onClose} />
            <Button
              type="submit"
              label={createCustomer.isPending ? "Guardando..." : "Guardar"}
            />
          </div>
        </fieldset>
      </form>
    </Dialog>
  );
}
