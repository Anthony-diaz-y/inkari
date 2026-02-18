'use server';

import { headers } from 'next/headers';
import { verifyTurnstile } from '@/shared/lib/turnstile/verify-turnstile';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function forgotPasswordAction(email: string, turnstileToken: string) {
	const ip = (await headers()).get('x-forwarded-for') ?? undefined;

	const { success: turnstileOk } = await verifyTurnstile(turnstileToken, ip);
	if (!turnstileOk) {
		return { error: 'Verificación de seguridad fallida. Intenta de nuevo.' };
	}

	try {
		const req = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email }),
		});

		const json = await req.json();
		if (!req.ok) return { error: json.error || 'No se pudo enviar el correo' };

		return { error: null };
	} catch {
		return { error: 'Error de conexión con el servidor' };
	}
}

export async function resetPasswordAction(token: string, password: string) {
	try {
		const req = await fetch(`${API_BASE_URL}/auth/reset-password/${token}`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ password }),
		});

		const json = await req.json();
		if (!req.ok) return { error: json.error || 'No se pudo restablecer la contraseña' };

		return { error: null };
	} catch {
		return { error: 'Error de conexión con el servidor' };
	}
}
