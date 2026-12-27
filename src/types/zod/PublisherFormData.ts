import { z } from "zod";

export const publisherSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio"),
});

export type PublisherFormData = z.infer<typeof publisherSchema>;
