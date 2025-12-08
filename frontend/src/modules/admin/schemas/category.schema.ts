import * as z from "zod";
import { CategoryFormValues } from "../types/category.types";

export const categorySchema: z.ZodType<CategoryFormValues> = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(100),
  description: z
    .string()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(500),
  image: z
    .union([z.string().url("Debe ser una URL válida"), z.literal("")])
    .default(""),
  isActive: z.boolean().default(true),
});

