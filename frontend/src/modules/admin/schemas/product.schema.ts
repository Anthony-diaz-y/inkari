import * as z from "zod";
import { ProductFormValues } from "../types/product.types";

export const productSchema: z.ZodType<ProductFormValues> = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(100),
  description: z
    .string()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(500),
  category: z.string().min(1, "Selecciona una categoría"),
  price: z.coerce.number().min(0.01, "El precio debe ser mayor a 0"),
  stock: z.coerce.number().int().min(0, "El stock no puede ser negativo"),
  image: z
    .union([z.string().url("Debe ser una URL válida"), z.literal("")])
    .optional(),
  isActive: z.boolean().default(false),
});

