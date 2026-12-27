import { z } from "zod";
import type {
  AdminProduct,
  CreateProductBody,
  ProductBody,
} from "@/types/Product";
import { omitNulls } from "@/lib/body";
import { newVariantValues, toVariantBody, variantSchema } from "./VariantFormData";

const productSchema = z
  .object({
    type: z.enum(["COMIC", "MERCH"]),
    title: z.string().trim().min(1, "El título es obligatorio"),
    description: z.string().trim().min(1, "La descripción es obligatoria"),
    publisherId: z.number().nullable(),
    writerId: z.number().nullable(),
    drawerId: z.number().nullable(),
    releaseDate: z.string(),
    featured: z.boolean(),
    active: z.boolean(),
  })
  .superRefine((product, ctx) => {
    if (product.type !== "COMIC") return;
    const required = {
      publisherId: "Debes seleccionar una editorial",
      writerId: "Debes seleccionar un escritor",
      drawerId: "Debes seleccionar un dibujante",
      releaseDate: "La fecha de lanzamiento es obligatoria",
    };
    for (const [field, message] of Object.entries(required)) {
      if (!product[field as keyof typeof required]) {
        ctx.addIssue({ code: "custom", path: [field], message });
      }
    }
  });

export type ProductValues = z.infer<typeof productSchema>;

/** `ProductFields` y `VariantFields` leen `product.*` y `variant.*` del formulario que los contiene. */
export const productFormSchema = z.object({ product: productSchema });
export type ProductFormData = z.infer<typeof productFormSchema>;

export const newProductFormSchema = z.object({
  product: productSchema,
  variant: variantSchema,
});
export type NewProductFormData = z.infer<typeof newProductFormSchema>;

export const newProductValues = {
  product: {
    type: "COMIC" as const,
    title: "",
    description: "",
    publisherId: null,
    writerId: null,
    drawerId: null,
    releaseDate: "",
    featured: false,
    active: true,
  },
  variant: newVariantValues,
};

export const toProductValues = (product: AdminProduct): ProductValues => ({
  type: product.type,
  title: product.title,
  description: product.description,
  publisherId: product.publisherId,
  writerId: product.writerId,
  drawerId: product.drawerId,
  releaseDate: product.releaseDate?.slice(0, 10) ?? "",
  featured: product.featured,
  active: product.active,
});

export const toProductBody = (values: ProductValues): ProductBody => ({
  title: values.title,
  description: values.description,
  publisherId: values.publisherId,
  writerId: values.writerId,
  drawerId: values.drawerId,
  releaseDate: values.releaseDate || null,
  featured: values.featured,
  active: values.active,
});

export const toCreateProductBody = ({
  product,
  variant,
}: NewProductFormData): CreateProductBody => ({
  type: product.type,
  ...omitNulls(toProductBody(product)),
  variant: omitNulls(toVariantBody(variant)),
});
