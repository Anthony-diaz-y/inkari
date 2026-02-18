import { z } from 'zod';

export const identifySchema = z.object({
	email: z.string().email('Email inválido'),
});

export const guestSchema = z.object({
	name: z.string().min(2, 'Nombre requerido'),
	phone: z.string().min(9, 'Teléfono inválido'),
});

export const loginSchema = z.object({
	password: z.string().min(6, 'Contraseña muy corta'),
});
