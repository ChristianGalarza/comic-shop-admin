"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { usePersons } from "@/app/hooks/usePersons";
import { usePublishers } from "@/app/hooks/usePublishers";
import Field, { inputClass } from "@/components/ui/Field";
import SearchableSelect from "@/components/ui/SearchableSelect";
import { formatCutoff, formatDateTime, formatDay } from "@/lib/dates";
import { getErrorMessage } from "@/lib/errors";
import { PRODUCT_TYPE_LABELS } from "@/lib/labels";
import type { AdminProduct } from "@/types/Product";
import type { ProductFormData } from "@/types/zod/ProductFormData";
import { personOptions } from "./personOptions";

const releaseHint = (product: AdminProduct | undefined) => {
  if (product?.arrivedAt) return undefined;
  return product?.preorderClosesAt
    ? "Sigue en preventa hasta que registres su llegada."
    : "Con una fecha futura el producto se vende en preventa.";
};

/** Sin `product` es un alta: el tipo se elige al crear y después no cambia. */
export default function ProductFields({ product }: { product?: AdminProduct }) {
  const {
    control,
    register,
    formState: { errors: formErrors },
  } = useFormContext<ProductFormData>();
  const errors = formErrors.product;
  const type = useWatch({ control, name: "product.type" });
  const publishers = usePublishers();
  const persons = usePersons();

  const isComic = type === "COMIC";
  const optional = isComic ? "" : " (opcional)";
  const dates = [
    ["FOC de la distribuidora", product?.focDate && formatDay(product.focDate)],
    [
      "Fecha límite para clientes",
      product?.preorderClosesAt && formatCutoff(product.preorderClosesAt),
    ],
    ["Llegada", product?.arrivedAt && formatDateTime(product.arrivedAt)],
  ].filter(([, value]) => value);
  const loadError = (error: Error | null) =>
    error ? getErrorMessage(error) : undefined;

  return (
    <>
      {!product && (
        <Field id="type" label="Tipo de producto">
          <select id="type" {...register("product.type")} className={inputClass}>
            {Object.entries(PRODUCT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field id="title" label="Título" error={errors?.title?.message}>
        <input
          id="title"
          {...register("product.title")}
          className={inputClass}
        />
      </Field>
      <Field
        id="description"
        label="Descripción"
        error={errors?.description?.message}
      >
        <textarea
          id="description"
          rows={4}
          {...register("product.description")}
          className={inputClass}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="product.publisherId"
          control={control}
          render={({ field }) => (
            <SearchableSelect
              id="publisherId"
              label={`Editorial${optional}`}
              options={publishers.data ?? []}
              value={field.value}
              onChange={field.onChange}
              isLoading={publishers.isPending}
              clearable={!isComic}
              placeholder="Busca y selecciona una editorial..."
              error={errors?.publisherId?.message ?? loadError(publishers.error)}
            />
          )}
        />
        <Field
          id="releaseDate"
          label={`Fecha de lanzamiento${optional}`}
          hint={releaseHint(product)}
          error={errors?.releaseDate?.message}
        >
          <input
            id="releaseDate"
            type="date"
            {...register("product.releaseDate")}
            className={inputClass}
          />
        </Field>
        <Controller
          name="product.writerId"
          control={control}
          render={({ field }) => (
            <SearchableSelect
              id="writerId"
              label="Escritor (opcional)"
              options={personOptions(persons.data, "isWriter", field.value)}
              value={field.value}
              onChange={field.onChange}
              isLoading={persons.isPending}
              clearable
              placeholder="Busca y selecciona un escritor..."
              error={loadError(persons.error)}
            />
          )}
        />
        <Controller
          name="product.drawerId"
          control={control}
          render={({ field }) => (
            <SearchableSelect
              id="drawerId"
              label="Dibujante (opcional)"
              options={personOptions(persons.data, "isDrawer", field.value)}
              value={field.value}
              onChange={field.onChange}
              isLoading={persons.isPending}
              clearable
              placeholder="Busca y selecciona un dibujante..."
              error={loadError(persons.error)}
            />
          )}
        />
      </div>
      {dates.length > 0 && (
        <dl className="grid gap-4 rounded-lg bg-gray-100 p-4 sm:grid-cols-3">
          {dates.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-gray-600">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <label className="flex items-center gap-2">
        <input type="checkbox" {...register("product.featured")} />
        Destacado en la portada de la tienda
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" {...register("product.active")} />
        Producto activo (visible en la tienda)
      </label>
    </>
  );
}
