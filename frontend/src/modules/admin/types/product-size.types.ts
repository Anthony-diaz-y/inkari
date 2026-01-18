export interface ProductSize {
  id: number;
  productId: number;
  name: string;
  priceModifier: string | number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

import { z } from "zod";
import { productSizeSchema } from "../schemas/product-size.schema";

export type ProductSizeFormValues = z.infer<typeof productSizeSchema>;
