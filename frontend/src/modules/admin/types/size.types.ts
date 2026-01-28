// src/modules/admin/types/size.types.ts
import { z } from 'zod';
import { sizeSchema } from '../schemas/size.schema';

export interface Size {
  id: number;
  name: string;
  description?: string | null;
  volume?: string | null;
  basePriceModifier: number;
  sortOrder: number;
  isActive: boolean;
  productCount?: number; // viene de GET /admin/sizes
}

export type SizeFormValues = z.infer<typeof sizeSchema>;
