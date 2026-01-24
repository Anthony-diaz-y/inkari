'use server';

import { cookies, headers } from 'next/headers';
import { LoginSchema } from '../schemas';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function authenticate(formData: FormData) {
	const loginCredentials = {
		email: formData.get('email'),
		password: formData.get('password'),
	};

	const auth = LoginSchema.safeParse(loginCredentials);
	if (!auth.success) {
		const errors = auth.error.issues.map((issue) => issue.message);
		return {
			success: false,
			errors,
		};
	}

	const url = `${API_BASE_URL}/auth/login`;
	const req = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			password: auth.data.password,
			email: auth.data.email,
		}),
	});

	const json = await req.json();

	if (!req.ok) {
		const { error } = json;
		return {
			success: false,
			errors: [error],
		};
	}

	const host = (await headers()).get('host') || '';
	let cookieDomain = undefined;

	if (process.env.NODE_ENV === 'production') {
		if (host.includes('herirt.dev')) {
			cookieDomain = '.herirt.dev';
		} else if (host.includes('inkari.shop')) {
			cookieDomain = '.inkari.shop';
		}
	}

	(await cookies()).set({
		name: 'INKARI_TOKEN',
		value: json,
		httpOnly: true,
		secure: true,
		sameSite: 'lax',
		path: '/',
		// Solo aplicamos el dominio en producción
		...(cookieDomain && { domain: cookieDomain }),
	});

	return {
		success: true,
		errors: [],
	};
}
