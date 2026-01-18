import * as z from "zod";

export const productSizeSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre es obligatorio")
    .max(50, "El nombre es muy largo"),

  priceModifier: z.coerce
    .number()
    .min(0, "El precio extra no puede ser negativo"),

  isActive: z.boolean().default(true),
});

export type ProductSizeSchemaType = z.infer<typeof productSizeSchema>;
