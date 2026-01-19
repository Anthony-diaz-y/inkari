'use server';

import { cookies } from 'next/headers';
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

	// Setear Cookie
	(await cookies()).set({
		name: 'INKARI_TOKEN',
		value: json,
		httpOnly: true,
		secure: true, // Obligatorio para HTTPS en producción
		sameSite: 'none', // Permite que la cookie se envíe desde Vercel hacia Render
		path: '/',
	});

	return {
		success: true,
		errors: [],
	};
}
