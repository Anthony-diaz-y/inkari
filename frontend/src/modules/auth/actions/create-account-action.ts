'use server';

import { RegisterSchema } from '../schemas';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function register(formData: FormData) {
	const registerData = Object.fromEntries(formData);

	// 1. Validar formato con Zod
	const registerParsed = RegisterSchema.safeParse(registerData);

	if (!registerParsed.success) {
		return {
			errors: registerParsed.error.issues.map((issue) => issue.message),
			success: '',
		};
	}

	try {
		const url = `${API_BASE_URL}/auth/create-account`;
		const req = await fetch(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(registerParsed.data),
		});

		const json = await req.json();

		if (!req.ok) {
			// IMPORTANTE: Tu backend envía { error: "..." }, no { message: "..." }
			const errorMsg = json.error || 'Error al crear la cuenta';
			return {
				errors: [errorMsg],
				success: '',
			};
		}

		// Si el backend devuelve un mensaje de éxito (con los 10 Karis), lo usamos
		return {
			errors: [],
			success: json.message || 'Cuenta creada correctamente, por favor confirma tu email.',
		};
	} catch (error) {
		return {
			errors: ['Error de conexión con el servidor'],
			success: '',
		};
	}
}
