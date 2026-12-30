import { z } from "zod";
import type { CreateAddressBody } from "@/types/Customer";
import { phoneSchema } from "./CustomerFormData";

const text = (max: number, message: string) =>
  z.string().trim().min(1, message).max(max, `Máximo ${max} caracteres`);

export const addressSchema = z.object({
  recipientName: text(120, "Escribe quién recibe"),
  phone: phoneSchema,
  street: text(200, "La calle y el número son obligatorios"),
  city: text(100, "La ciudad es obligatoria"),
  state: text(100, "El estado es obligatorio"),
  zipCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "El código postal debe tener 5 dígitos"),
  references: z.string().trim().max(300, "Máximo 300 caracteres"),
  isDefault: z.boolean(),
});

export type AddressFormData = z.infer<typeof addressSchema>;

export const toCreateAddressBody = ({
  references,
  ...values
}: AddressFormData): CreateAddressBody => ({
  ...values,
  ...(references && { references }),
});
