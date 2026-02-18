'use server';

import { cookies, headers } from 'next/headers';
import { verifyTurnstile } from '@/shared/lib/turnstile/verify-turnstile';
import { LoginSchema } from '../schemas';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function authenticate(formData: FormData) {
	// Verificar Turnstile antes de cualquier lógica
	const turnstileToken = formData.get('turnstileToken') as string;
	const ip = (await headers()).get('x-forwarded-for') ?? undefined;

	const { success: turnstileOk } = await verifyTurnstile(turnstileToken, ip);
	if (!turnstileOk) {
		return { success: false, errors: ['Verificación de seguridad fallida. Intenta de nuevo.'] };
	}

	// Validar datos con Zod
	const loginCredentials = {
		email: formData.get('email'),
		password: formData.get('password'),
	};

	const auth = LoginSchema.safeParse(loginCredentials);
	if (!auth.success) {
		return { success: false, errors: auth.error.issues.map((i) => i.message) };
	}

	// Llamar al backend
	const req = await fetch(`${API_BASE_URL}/auth/login`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email: auth.data.email, password: auth.data.password }),
	});

	const json = await req.json();

	if (!req.ok) {
		return { success: false, errors: [json.error] };
	}

	// Setear cookie
	const host = (await headers()).get('host') || '';
	let cookieDomain = undefined;

	if (process.env.NODE_ENV === 'production') {
		if (host.includes('herirt.dev')) cookieDomain = '.herirt.dev';
		else if (host.includes('inkari.shop')) cookieDomain = '.inkari.shop';
	}

	(await cookies()).set({
		name: 'INKARI_TOKEN',
		value: json,
		httpOnly: true,
		secure: true,
		sameSite: 'lax',
		path: '/',
		...(cookieDomain && { domain: cookieDomain }),
	});

	return { success: true, errors: [] };
}
