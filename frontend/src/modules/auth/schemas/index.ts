import { z } from 'zod';

export const RegisterSchema = z
	.object({
		email: z.string().min(1, { message: 'El email es obligatorio' }).email({ message: 'Email no valido' }),
		name: z.string().min(1, { message: 'Tu nombre no puede ir vacio' }),
		dni: z.string().length(8, "El DNI debe tener 8 dígitos"), 
  		phone: z.string().min(9, "El teléfono es obligatorio"),
		password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  		password_confirmation: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
	})
	.refine((data) => data.password === data.password_confirmation, {
		message: 'Los passwords no son iguales',
		path: ['password_confirmation'],
	});

export const LoginSchema = z.object({
	email: z.string().min(1, { message: 'El Email es Obligatorio' }).email({ message: 'Email no válido' }),
	password: z.string().min(1, { message: 'El Password no puede ir vacio' }),
});

export const TokenSchema = z
	.string({ message: 'Token no valido' })
	.min(6, { message: 'Token no valido' })
	.max(6, { message: 'Token no valido' });

export const ForgotPasswordSchema = z.object({
	email: z.string().min(1, { message: 'El Email es Obligatorio' }).email({ message: 'Email no válido' }),
});

export const UserSchema = z.object({
	id: z.number(),
	name: z.string(),
	email: z.string().email(),
	role: z.string(),
	dni: z.string().nullish().transform(val => val ?? undefined),
	phone: z.string().nullish().transform(val => val ?? undefined),
	confirmed: z.boolean().optional(),
	status: z.string().nullish().transform(val => val ?? undefined),
	birthyear: z.number().nullish().transform(val => val ?? undefined),
	address: z.string().nullish().transform(val => val ?? undefined),
	createdAt: z.string().nullish().transform(val => val ?? undefined),
	updatedAt: z.string().nullish().transform(val => val ?? undefined),
});

export type User = z.infer<typeof UserSchema>;
