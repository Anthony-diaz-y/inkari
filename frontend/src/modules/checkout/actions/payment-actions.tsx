'use server';

import { headers } from 'next/headers';
import { verifyTurnstile } from '@/shared/lib/turnstile/verify-turnstile';

export async function verifyTurnstileForPayment(turnstileToken: string) {
	const ip = (await headers()).get('x-forwarded-for') ?? undefined;
	const { success } = await verifyTurnstile(turnstileToken, ip);

	if (!success) {
		return { success: false, error: 'Verificación de seguridad fallida. Recarga la página e intenta de nuevo.' };
	}

	return { success: true, error: null };
}
