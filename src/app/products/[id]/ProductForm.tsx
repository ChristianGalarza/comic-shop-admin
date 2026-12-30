"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useUpdateProduct } from "@/app/hooks/useProducts";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useNotify } from "@/components/ui/Notices";
import { changedFields } from "@/lib/body";
import { formatDay, isPreorder } from "@/lib/dates";
import { PRODUCT_TYPE_LABELS } from "@/lib/labels";
import type { AdminProduct } from "@/types/Product";
import {
  ProductFormData,
  productFormSchema,
  toProductBody,
  toProductValues,
} from "@/types/zod/ProductFormData";
import ProductFields from "../ProductFields";

export default function ProductForm({ product }: { product: AdminProduct }) {
  const notify = useNotify();
  const updateProduct = useUpdateProduct();
  const [saved, setSaved] = useState(() => toProductValues(product));
  const form = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: { product: saved },
  });

  const onSubmit = ({ product: values }: ProductFormData) =>
    updateProduct.mutate(
      {
        id: product.id,
        body: changedFields(toProductBody(saved), toProductBody(values)),
      },
      {
        onSuccess: (updated) => {
          const updatedValues = toProductValues(updated);
          setSaved(updatedValues);
          form.reset({ product: updatedValues });
          notify("success", "Producto guardado");
        },
      },
    );

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className="rounded-2xl bg-white p-4 shadow-xl sm:p-8"
      >
        <fieldset
          disabled={updateProduct.isPending}
          className="flex flex-col gap-4"
        >
          <h2 className="text-xl font-bold">Datos del producto</h2>
          <p className="text-gray-600">
            {PRODUCT_TYPE_LABELS[product.type]}
            {isPreorder(product) && " · En preventa"}
            {isPreorder(product) &&
              product.releaseDate &&
              `, sale el ${formatDay(product.releaseDate)}`}
          </p>
          <ProductFields product={product} />
          {updateProduct.isError && (
            <ErrorMessage
              title="No se guardaron los cambios"
              error={updateProduct.error}
            />
          )}
          <Button
            type="submit"
            label={updateProduct.isPending ? "Guardando..." : "Guardar cambios"}
            disabled={updateProduct.isPending || !form.formState.isDirty}
          />
        </fieldset>
      </form>
    </FormProvider>
  );
}
