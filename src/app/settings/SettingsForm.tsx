"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useUpdateSettings } from "@/app/hooks/useSettings";
import Button from "@/components/ui/buttons/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Field, { inputClass } from "@/components/ui/Field";
import { useNotify } from "@/components/ui/Notices";
import { changedFields } from "@/lib/body";
import type { Settings } from "@/types/Settings";
import {
  SettingsFormData,
  settingsSchema,
  toSettingsBody,
  toSettingsValues,
} from "@/types/zod/SettingsFormData";

const cardClass =
  "flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-xl sm:p-8";

export default function SettingsForm({ settings }: { settings: Settings }) {
  const notify = useNotify();
  const updateSettings = useUpdateSettings();
  const [saved, setSaved] = useState(() => toSettingsValues(settings));
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: saved,
  });

  const onSubmit = (values: SettingsFormData) =>
    updateSettings.mutate(
      changedFields(toSettingsBody(saved), toSettingsBody(values)),
      {
        onSuccess: (updated) => {
          const updatedValues = toSettingsValues(updated);
          setSaved(updatedValues);
          reset(updatedValues);
          notify("success", "Ajustes guardados");
        },
      },
    );

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <fieldset
        disabled={updateSettings.isPending}
        className="flex flex-col gap-6"
      >
        <section className={cardClass}>
          <h2 className="text-xl font-bold">Precios del catálogo</h2>
          <p className="text-gray-600">
            Sirven para calcular el precio sugerido de lo que agregues a la
            tienda. Los precios ya publicados no cambian.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="exchangeRate"
              label="Tipo de cambio (pesos por dólar)"
              error={errors.exchangeRate?.message}
            >
              <input
                id="exchangeRate"
                type="number"
                step="0.01"
                min="0.01"
                max="100"
                {...register("exchangeRate", { valueAsNumber: true })}
                className={inputClass}
              />
            </Field>
            <Field
              id="priceRound"
              label="Redondeo (pesos)"
              hint="El precio sube al siguiente múltiplo. Con 5, $87.80 queda en $90."
              error={errors.priceRound?.message}
            >
              <input
                id="priceRound"
                type="number"
                step="0.01"
                min="0.01"
                max="1000"
                {...register("priceRound", { valueAsNumber: true })}
                className={inputClass}
              />
            </Field>
          </div>
        </section>
        <section className={cardClass}>
          <h2 className="text-xl font-bold">Preventas y pull list</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="cutoffDaysBeforeFoc"
              label="Fecha límite para clientes: días antes del FOC"
              hint="Los clientes reservan hasta ese día a las 11:59 p.m. Al cambiarlo también se mueve lo ya publicado, salvo los cierres a los que les pusiste otra fecha."
              error={errors.cutoffDaysBeforeFoc?.message}
            >
              <input
                id="cutoffDaysBeforeFoc"
                type="number"
                step="1"
                min="0"
                max="14"
                {...register("cutoffDaysBeforeFoc", { valueAsNumber: true })}
                className={inputClass}
              />
            </Field>
            <Field
              id="pullDiscountPercent"
              label="Descuento de pull list (%)"
              hint="Se aplica a los números de las series que sigue cada cliente."
              error={errors.pullDiscountPercent?.message}
            >
              <input
                id="pullDiscountPercent"
                type="number"
                step="1"
                min="0"
                max="90"
                {...register("pullDiscountPercent", { valueAsNumber: true })}
                className={inputClass}
              />
            </Field>
          </div>
        </section>
        {updateSettings.isError && (
          <ErrorMessage
            title="No se guardaron los ajustes"
            error={updateSettings.error}
          />
        )}
        <Button
          type="submit"
          label={updateSettings.isPending ? "Guardando..." : "Guardar ajustes"}
          disabled={updateSettings.isPending || !isDirty}
        />
      </fieldset>
    </form>
  );
}
