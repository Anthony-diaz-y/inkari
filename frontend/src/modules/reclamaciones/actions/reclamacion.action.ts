'use server';

import { headers } from 'next/headers';
import { verifyTurnstile } from '@/shared/lib/turnstile/verify-turnstile';
import type { ReclamacionData } from '@/modules/legal/container/LibroReclamacionesContainer';

const API_BASE_URL = process.env.API_URL || 'http://localhost:4000/api';

export async function enviarReclamacionAction(data: ReclamacionData & { turnstileToken: string }) {
	const ip = (await headers()).get('x-forwarded-for') ?? undefined;
	const { success: turnstileOk } = await verifyTurnstile(data.turnstileToken, ip);

	if (!turnstileOk) {
		return { error: 'Verificación de seguridad fallida. Intenta de nuevo.' };
	}

	const { turnstileToken, ...reclamacionData } = data;

	try {
		const req = await fetch(`${API_BASE_URL}/public/reclamaciones`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...reclamacionData, fechaReclamo: new Date().toISOString() }),
		});

		const json = await req.json().catch(() => ({}));

		if (!req.ok) {
			return { error: json.error || json.message || 'Error al enviar la reclamación' };
		}

		return { error: null };
	} catch {
		return { error: 'Error de conexión con el servidor' };
	}
}
