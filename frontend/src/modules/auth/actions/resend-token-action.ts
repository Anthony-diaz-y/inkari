'use server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function resendToken(email: string) {
	if (!email) return { error: 'Email no encontrado' };

	try {
		const url = `${API_BASE_URL}/auth/resend-token`;
		const req = await fetch(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email }),
		});

		const json = await req.json();

		if (!req.ok) {
			return { error: json.error || 'Error al reenviar el código' };
		}

		return { success: json.message };
	} catch (error) {
		return { error: 'Error de conexión con el servidor' };
	}
}
