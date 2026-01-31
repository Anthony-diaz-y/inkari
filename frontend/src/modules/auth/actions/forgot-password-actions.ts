'use server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function forgotPasswordAction(email: string) {
	try {
		const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email }),
		});
		const json = await res.json();
		if (!res.ok) return { error: json.error || 'Error al procesar la solicitud' };
		return { success: json };
	} catch (error) {
		return { error: 'Error de conexión' };
	}
}

export async function resetPasswordAction(token: string, password: string) {
	try {
		const res = await fetch(`${API_BASE_URL}/auth/reset-password/${token}`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ password }),
		});
		const json = await res.json();
		if (!res.ok) return { error: json.error || 'Error al actualizar' };
		return { success: json };
	} catch (error) {
		return { error: 'Error de conexión' };
	}
}
