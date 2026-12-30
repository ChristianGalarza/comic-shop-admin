import { z } from "zod";
import type { AdminVariant, VariantBody } from "@/types/Product";

const MAX_PRICE = 1_000_000;

export const variantSchema = z
  .object({
    sku: z.string().trim().min(1, "El SKU es obligatorio"),
    name: z.string().trim().min(1, "El nombre es obligatorio"),
    condition: z.enum(["NEW", "USED"]),
    grade: z.string().trim(),
    conditionNotes: z.string().trim(),
    coverArtistId: z.number().nullable(),
    price: z
      .number("Escribe el precio")
      .min(0.01, "El precio debe ser mayor a cero")
      .max(MAX_PRICE, "El precio máximo es $1,000,000"),
    stock: z
      .number("Escribe el stock")
      .int("El stock debe ser un número entero")
      .min(0, "El stock no puede ser negativo")
      .max(1_000_000, "El stock máximo es 1,000,000"),
    openPreorder: z.boolean(),
    active: z.boolean(),
  })
  .superRefine((variant, ctx) => {
    if (variant.condition !== "USED") return;
    if (!variant.grade) {
      ctx.addIssue({
        code: "custom",
        path: ["grade"],
        message: "Indica el grado del ejemplar usado",
      });
    }
    if (variant.stock > 1) {
      ctx.addIssue({
        code: "custom",
        path: ["stock"],
        message: "Un ejemplar usado es único: el stock solo puede ser 0 o 1",
      });
    }
  });

export type VariantValues = z.infer<typeof variantSchema>;

export const variantFormSchema = z.object({ variant: variantSchema });
export type VariantFormData = z.infer<typeof variantFormSchema>;

export const newVariantValues = {
  sku: "",
  name: "",
  condition: "NEW" as const,
  grade: "",
  conditionNotes: "",
  coverArtistId: null,
  openPreorder: false,
  active: true,
};

export const toVariantValues = (variant: AdminVariant): VariantValues => ({
  sku: variant.sku,
  name: variant.name,
  condition: variant.condition,
  grade: variant.grade ?? "",
  conditionNotes: variant.conditionNotes ?? "",
  coverArtistId: variant.coverArtistId,
  price: variant.priceCents / 100,
  stock: variant.stock,
  openPreorder: variant.openPreorder,
  active: variant.active,
});

/** El grado y las notas solo describen ejemplares usados, que no admiten preventa abierta. */
export const toVariantBody = (values: VariantValues): VariantBody => {
  const isUsed = values.condition === "USED";
  return {
    sku: values.sku,
    name: values.name,
    condition: values.condition,
    grade: isUsed ? values.grade : null,
    conditionNotes: (isUsed && values.conditionNotes) || null,
    coverArtistId: values.coverArtistId,
    priceCents: Math.round(values.price * 100),
    stock: values.stock,
    openPreorder: !isUsed && values.openPreorder,
    active: values.active,
  };
};
