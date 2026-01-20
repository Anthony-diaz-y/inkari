'use server';

import { cookies } from 'next/headers';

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

		// Establecer cookie de sesión
		const isProduction = process.env.NODE_ENV === 'production';

		(await cookies()).set({
			name: 'INKARI_TOKEN',
			value: jwtToken,
			httpOnly: true,
			secure: true,
			sameSite: 'lax',
			path: '/',
			// Solo aplicamos el dominio en producción
			...(isProduction && { domain: '.herirt.dev' }),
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
