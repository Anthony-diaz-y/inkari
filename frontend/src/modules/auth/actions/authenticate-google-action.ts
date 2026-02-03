'use server';

import { cookies, headers } from 'next/headers';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function authenticateWithGoogle(token: string) {
	const url = `${API_BASE_URL}/auth/google`;

	try {
		const req = await fetch(url, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ token }),
		});

		if (!req.ok) {
			const json = await req.json();
			return {
				success: false,
				error: json.error || 'Error al iniciar sesión con Google',
			};
		}

		const jwtToken = await req.json();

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
			value: jwtToken.token,
			httpOnly: true,
			secure: true,
			sameSite: 'lax',
			path: '/',
			// Solo aplicamos el dominio en producción
			...(cookieDomain && { domain: cookieDomain }),
		});

		return {
			success: true,
			error: null,
		};
	} catch (error) {
		console.error('Error en Google Login:', error);
		return {
			success: false,
			error: 'Error al conectar con el servidor',
		};
	}
}
