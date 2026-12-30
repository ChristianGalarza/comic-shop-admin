"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useCreateProduct, useUploadImages } from "@/app/hooks/useProducts";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import ImageInput from "@/components/ui/ImageInput";
import { useNotify } from "@/components/ui/Notices";
import { getErrorMessage } from "@/lib/errors";
import {
  NewProductFormData,
  newProductFormSchema,
  newProductValues,
  toCreateProductBody,
} from "@/types/zod/ProductFormData";
import ProductFields from "../ProductFields";
import VariantFields from "../VariantFields";

export default function NewProductPage() {
  const router = useRouter();
  const notify = useNotify();
  const createProduct = useCreateProduct();
  const uploadImages = useUploadImages();
  const [files, setFiles] = useState<File[]>([]);

  const form = useForm<NewProductFormData>({
    resolver: zodResolver(newProductFormSchema),
    defaultValues: newProductValues,
  });
  const releaseDate = useWatch({
    control: form.control,
    name: "product.releaseDate",
  });

  // Tras crearlo, el formulario sigue bloqueado hasta salir para no duplicarlo.
  const isBusy = createProduct.isPending || createProduct.isSuccess;

  const finish = (id: number) => router.push(`/products/${id}`);

  const onSubmit = (data: NewProductFormData) =>
    createProduct.mutate(toCreateProductBody(data), {
      onSuccess: (product) => {
        if (files.length === 0) {
          notify("success", `"${product.title}" creado`);
          finish(product.id);
          return;
        }
        uploadImages.mutate(
          { variantId: product.variants[0].id, files },
          {
            onSuccess: () => notify("success", `"${product.title}" creado`),
            onError: (error) =>
              notify(
                "error",
                `El producto sí se creó, pero faltan imágenes: puedes subirlas desde esta página. ${getErrorMessage(error)}`,
              ),
            onSettled: () => finish(product.id),
          },
        );
      },
    });

  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold">Agregar producto</h1>
      <FormProvider {...form}>
        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <fieldset disabled={isBusy} className="flex flex-col gap-6">
            <section className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-xl sm:p-8">
              <h2 className="text-xl font-bold">Datos del producto</h2>
              <ProductFields />
            </section>
            <section className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-xl sm:p-8">
              <h2 className="text-xl font-bold">Primera variante</h2>
              <p className="text-gray-600">
                Después podrás agregar más portadas o ejemplares usados.
              </p>
              <VariantFields
                dates={{
                  releaseDate: releaseDate || null,
                  preorderClosesAt: null,
                  arrivedAt: null,
                }}
              />
              <ImageInput
                id="images"
                label="Imágenes (opcional)"
                disabled={isBusy}
                onSelect={(added) => setFiles((current) => [...current, ...added])}
              />
              {files.length > 0 && (
                <ul className="flex flex-col gap-2">
                  {files.map((file, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between gap-3 rounded bg-gray-100 px-3 py-2"
                    >
                      <span className="min-w-0 truncate">{file.name}</span>
                      <Button
                        label="Quitar"
                        aria-label={`Quitar ${file.name}`}
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          setFiles((current) =>
                            current.filter((_, i) => i !== index),
                          )
                        }
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
            {createProduct.isError && (
              <ErrorMessage
                title="No se creó el producto"
                error={createProduct.error}
              />
            )}
            <Button
              type="submit"
              label={
                uploadImages.isPending
                  ? "Subiendo imágenes..."
                  : isBusy
                    ? "Guardando..."
                    : "Crear producto"
              }
            />
          </fieldset>
        </form>
      </FormProvider>
    </main>
  );
}
