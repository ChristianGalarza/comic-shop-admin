import { z } from "zod";
import type { CreateCustomerBody } from "@/types/Customer";

const PHONE_MESSAGE = "El teléfono debe tener 10 dígitos";

export const phoneSchema = z.string().trim().regex(/^\d{10}$/, PHONE_MESSAGE);

export const newCustomerSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio"),
  phone: phoneSchema,
  email: z.union([z.literal(""), z.email("Escribe un correo válido")]),
  trusted: z.boolean(),
});

export type NewCustomerFormData = z.infer<typeof newCustomerSchema>;

export const toCreateCustomerBody = ({
  email,
  ...values
}: NewCustomerFormData): CreateCustomerBody => ({
  ...values,
  ...(email && { email }),
});

/** Quien tiene cuenta puede no haber dado su teléfono. */
export const customerSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio"),
  phone: z.union([z.literal(""), phoneSchema], PHONE_MESSAGE),
});

export type CustomerFormData = z.infer<typeof customerSchema>;
