"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { usePersons } from "@/app/hooks/usePersons";
import Field, { inputClass } from "@/components/ui/Field";
import SearchableSelect from "@/components/ui/SearchableSelect";
import type { SaleDates } from "@/lib/dates";
import { getErrorMessage } from "@/lib/errors";
import { CONDITION_LABELS } from "@/lib/labels";
import type { VariantFormData } from "@/types/zod/VariantFormData";
import { personOptions } from "./personOptions";
import { STOCK_LABELS, type StockMode, stockMode } from "./stockMode";

interface VariantFieldsProps {
  /** Fechas del producto: definen qué significa el stock. */
  dates: SaleDates;
  /** Unidades apartadas por pedidos sin pagar; el stock no puede bajar de ahí. */
  reserved?: number;
}

const STOCK_HINTS: Record<StockMode, string | null> = {
  STOCK: null,
  QUOTA:
    "Preventa: aquí el stock es el cupo de unidades que se pueden vender por adelantado. Cuando se publique, ajústalo a las unidades físicas que queden libres.",
  EXTRAS:
    "Con la preventa abierta el stock son solo los extras: no limita lo que se aparta antes de la fecha límite.",
};

const stockHint = (mode: StockMode, reserved: number) => {
  const hints = [];
  if (STOCK_HINTS[mode]) hints.push(STOCK_HINTS[mode]);
  if (reserved > 0) {
    hints.push(`Hay ${reserved} apartadas por pedidos sin pagar.`);
  }
  return hints.join(" ") || undefined;
};

export default function VariantFields({
  dates,
  reserved = 0,
}: VariantFieldsProps) {
  const {
    control,
    register,
    formState: { errors: formErrors },
  } = useFormContext<VariantFormData>();
  const errors = formErrors.variant;
  const [condition, openPreorder] = useWatch({
    control,
    name: ["variant.condition", "variant.openPreorder"],
  });
  const isUsed = condition === "USED";
  const mode = stockMode(dates, !isUsed && openPreorder);
  const persons = usePersons();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="variantName"
          label="Nombre de la variante"
          error={errors?.name?.message}
        >
          <input
            id="variantName"
            placeholder="Portada A"
            {...register("variant.name")}
            className={inputClass}
          />
        </Field>
        <Field id="sku" label="SKU" error={errors?.sku?.message}>
          <input id="sku" {...register("variant.sku")} className={inputClass} />
        </Field>
        <Field
          id="price"
          label="Precio (pesos MXN)"
          error={errors?.price?.message}
        >
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
              $
            </span>
            <input
              id="price"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              {...register("variant.price", { valueAsNumber: true })}
              className={`${inputClass} pl-7`}
            />
          </div>
        </Field>
        <Field
          id="stock"
          label={STOCK_LABELS[mode]}
          hint={stockHint(mode, reserved)}
          error={errors?.stock?.message}
        >
          <input
            id="stock"
            type="number"
            step="1"
            min="0"
            placeholder="0"
            {...register("variant.stock", { valueAsNumber: true })}
            className={inputClass}
          />
        </Field>
        <Field
          id="condition"
          label="Condición"
          hint={
            isUsed
              ? "Cada ejemplar usado es una variante propia, con stock 0 o 1."
              : undefined
          }
        >
          <select
            id="condition"
            {...register("variant.condition")}
            className={inputClass}
          >
            {Object.entries(CONDITION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Controller
          name="variant.coverArtistId"
          control={control}
          render={({ field }) => (
            <SearchableSelect
              id="coverArtistId"
              label="Artista de portada (opcional)"
              options={personOptions(persons.data, "isDrawer", field.value)}
              value={field.value}
              onChange={field.onChange}
              isLoading={persons.isPending}
              clearable
              placeholder="Busca y selecciona un artista..."
              error={persons.error ? getErrorMessage(persons.error) : undefined}
            />
          )}
        />
      </div>
      {isUsed && (
        <>
          <Field id="grade" label="Grado" error={errors?.grade?.message}>
            <input
              id="grade"
              placeholder="VF 8.0"
              {...register("variant.grade")}
              className={inputClass}
            />
          </Field>
          <Field
            id="conditionNotes"
            label="Notas sobre su estado (opcional)"
            error={errors?.conditionNotes?.message}
          >
            <textarea
              id="conditionNotes"
              rows={2}
              {...register("variant.conditionNotes")}
              className={inputClass}
            />
          </Field>
        </>
      )}
      {!isUsed && (
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              aria-describedby="openPreorderHint"
              {...register("variant.openPreorder")}
            />
            Preventa abierta
          </label>
          <p id="openPreorderHint" className="mt-1 text-sm text-gray-600">
            Se aparta sin cupo hasta la fecha límite para clientes. Solo tiene
            efecto en productos que la tienen, como los del catálogo de Lunar.
          </p>
        </div>
      )}
      <label className="flex items-center gap-2">
        <input type="checkbox" {...register("variant.active")} />
        Variante activa (a la venta)
      </label>
    </>
  );
}
