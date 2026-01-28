// src/modules/admin/schemas/size.schema.ts
import { z } from 'zod';

const numberFromInput = z.preprocess((v) => {
  if (v === '' || v === null || v === undefined) return undefined;
  if (typeof v === 'string') return Number(v);
  return v;
}, z.number().min(0));

export const sizeSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(50),
  description: z.string().optional(),
  volume: z.string().optional(),
  basePriceModifier: numberFromInput.default(0),
  sortOrder: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().min(0)).default(0),
  isActive: z.boolean().optional().default(true),
});
