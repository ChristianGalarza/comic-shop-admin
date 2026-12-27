import { z } from "zod";

export const personSchema = z
  .object({
    name: z.string().trim().min(1, "El nombre es obligatorio"),
    isWriter: z.boolean(),
    isDrawer: z.boolean(),
  })
  .refine((person) => person.isWriter || person.isDrawer, {
    path: ["isWriter"],
    message: "Marca al menos un rol",
  });

export type PersonFormData = z.infer<typeof personSchema>;
