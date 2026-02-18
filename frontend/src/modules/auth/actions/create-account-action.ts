'use server';

import { headers } from 'next/headers';
import { verifyTurnstile } from '@/shared/lib/turnstile/verify-turnstile';
import { RegisterSchema } from '../schemas';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function register(formData: FormData) {
	// Verificar Turnstile antes de cualquier lógica
	const turnstileToken = formData.get('turnstileToken') as string;
	const ip = (await headers()).get('x-forwarded-for') ?? undefined;

	const { success: turnstileOk } = await verifyTurnstile(turnstileToken, ip);
	if (!turnstileOk) {
		return { errors: ['Verificación de seguridad fallida. Intenta de nuevo.'], success: '' };
	}

	// Validar con Zod
	const registerData = Object.fromEntries(formData);
	delete registerData.turnstileToken;

	const registerParsed = RegisterSchema.safeParse(registerData);
	if (!registerParsed.success) {
		return { errors: registerParsed.error.issues.map((i) => i.message), success: '' };
	}

	try {
		const req = await fetch(`${API_BASE_URL}/auth/create-account`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(registerParsed.data),
		});

		const json = await req.json();

		if (!req.ok) {
			return { errors: [json.error || 'Error al crear la cuenta'], success: '' };
		}

		return { errors: [], success: json.message || 'Cuenta creada correctamente, por favor confirma tu email.' };
	} catch {
		return { errors: ['Error de conexión con el servidor'], success: '' };
	}
}
