// schemas/coupon.schema.ts
import { z } from 'zod';

export const couponSchema = z.object({
	code: z.string().min(3, 'Mínimo 3 caracteres').max(20, 'Máximo 20 caracteres').toUpperCase(),
	type: z.enum(['percentage', 'fixed']),
	value: z.number().min(0.01, 'El valor debe ser mayor a 0'),
	expirationDate: z.string().min(1, 'La fecha es requerida'),
	usageLimit: z.number().int().min(1, 'Mínimo 1 uso'),
	minPurchaseAmount: z.number().min(0, 'No puede ser negativo'),
	maxDiscountAmount: z.number().min(0, 'No puede ser negativo'),
});

export type CouponFormValues = z.infer<typeof couponSchema>;
