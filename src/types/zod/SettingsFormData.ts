import { z } from "zod";
import type { Settings } from "@/types/Settings";

/** El tipo de cambio y el redondeo se capturan en pesos. */
export const settingsSchema = z.object({
  exchangeRate: z
    .number("Escribe el tipo de cambio")
    .min(0.01, "El tipo de cambio debe ser mayor a cero")
    .max(100, "El tipo de cambio máximo es $100"),
  priceRound: z
    .number("Escribe el redondeo")
    .min(0.01, "El redondeo debe ser mayor a cero")
    .max(1000, "El redondeo máximo es $1,000"),
  cutoffDaysBeforeFoc: z
    .number("Escribe los días")
    .int("Los días deben ser un número entero")
    .min(0, "Los días no pueden ser negativos")
    .max(14, "El máximo es 14 días"),
  pullDiscountPercent: z
    .number("Escribe el descuento")
    .int("El descuento debe ser un número entero")
    .min(0, "El descuento no puede ser negativo")
    .max(90, "El descuento máximo es 90 %"),
});

export type SettingsFormData = z.infer<typeof settingsSchema>;

export const toSettingsValues = (settings: Settings): SettingsFormData => ({
  exchangeRate: settings.mxnCentsPerUsd / 100,
  priceRound: settings.priceRoundCents / 100,
  cutoffDaysBeforeFoc: settings.cutoffDaysBeforeFoc,
  pullDiscountPercent: settings.pullDiscountPercent,
});

export const toSettingsBody = (values: SettingsFormData): Settings => ({
  mxnCentsPerUsd: Math.round(values.exchangeRate * 100),
  priceRoundCents: Math.round(values.priceRound * 100),
  cutoffDaysBeforeFoc: values.cutoffDaysBeforeFoc,
  pullDiscountPercent: values.pullDiscountPercent,
});
