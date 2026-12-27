"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useCreateVariant, useUpdateVariant } from "@/app/hooks/useProducts";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useNotify } from "@/components/ui/Notices";
import { changedFields, omitNulls } from "@/lib/body";
import type { AdminVariant } from "@/types/Product";
import {
  newVariantValues,
  toVariantBody,
  toVariantValues,
  VariantFormData,
  variantFormSchema,
} from "@/types/zod/VariantFormData";
import VariantFields from "../VariantFields";

interface VariantFormProps {
  productId: number;
  variant?: AdminVariant;
  isPreorder: boolean;
  onClose: () => void;
}

export default function VariantForm({
  productId,
  variant,
  isPreorder,
  onClose,
}: VariantFormProps) {
  const notify = useNotify();
  const createVariant = useCreateVariant(productId);
  const updateVariant = useUpdateVariant();
  const { isPending, error } = variant ? updateVariant : createVariant;

  // Se compara con lo que había al abrir, no con lo que llegue mientras se edita.
  const [initial] = useState(() => variant && toVariantValues(variant));
  const form = useForm<VariantFormData>({
    resolver: zodResolver(variantFormSchema),
    defaultValues: { variant: initial ?? newVariantValues },
  });

  const onSubmit = ({ variant: values }: VariantFormData) => {
    const body = toVariantBody(values);
    const onSuccess = () => {
      notify("success", `Variante "${body.name}" guardada`);
      onClose();
    };
    if (variant && initial) {
      updateVariant.mutate(
        { id: variant.id, body: changedFields(toVariantBody(initial), body) },
        { onSuccess },
      );
    } else {
      createVariant.mutate(omitNulls(body), { onSuccess });
    }
  };

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <fieldset disabled={isPending} className="flex flex-col gap-4">
          <VariantFields isPreorder={isPreorder} reserved={variant?.reserved} />
          {error && (
            <ErrorMessage title="No se guardó la variante" error={error} />
          )}
          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              label={isPending ? "Guardando..." : "Guardar variante"}
              disabled={isPending || !form.formState.isDirty}
            />
            <Button label="Cancelar" variant="secondary" onClick={onClose} />
          </div>
        </fieldset>
      </form>
    </FormProvider>
  );
}
