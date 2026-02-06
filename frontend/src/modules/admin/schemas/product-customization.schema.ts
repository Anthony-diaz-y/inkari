import { z } from "zod";

export const productCustomizationSchema = z.object({
  productId: z.number().int().positive("Producto inválido"),
  sizeIds: z.array(z.number().int().positive()).default([]),
  customizationCategoryIds: z.array(z.number().int().positive()).default([]),
  isActive: z.boolean().optional().default(true),
});

export type ProductCustomizationFormValues = z.infer<typeof productCustomizationSchema>;
