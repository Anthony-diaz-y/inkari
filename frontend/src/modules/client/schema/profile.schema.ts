import { z } from 'zod';

export const updateProfileSchema = z.object({
	dni: z
		.string()
		.min(1, 'El DNI es requerido')
		.length(8, 'El DNI debe tener 8 dígitos')
		.regex(/^\d+$/, 'Solo números permitidos'),
	phone: z
		.string()
		.transform((val) => val.replace(/\s/g, ''))
		.pipe(
			z.string().refine((val) => val === '' || (val.length === 9 && /^9/.test(val)), {
				message: 'Debe ser un número válido de 9 dígitos y empezar con 9',
			}),
		)
		.optional()
		.or(z.literal('')),
	address: z.string().min(1, 'La dirección es requerida').max(200, 'Demasiado larga'),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
