import { z } from "zod";

export const customizationOptionSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio").max(100),
  description: z.string().optional(),
  priceModifier: z.coerce.number().min(0).default(0),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isDefault: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export type CustomizationOptionSchemaType = z.infer<typeof customizationOptionSchema>;
