/**
 * Verifica el token de Cloudflare Turnstile en el servidor.
 * Usar dentro de Server Actions o Route Handlers (nunca en el cliente).
 */

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

interface TurnstileVerifyResult {
	success: boolean;
	errorCodes?: string[];
}

export async function verifyTurnstile(token: string | null | undefined, ip?: string): Promise<TurnstileVerifyResult> {
	// Sin token → fallo inmediato
	if (!token) {
		return { success: false, errorCodes: ['missing-token'] };
	}

	const secret = process.env.TURNSTILE_SECRET_KEY;

	// En desarrollo sin key configurada, dejar pasar (facilita el dev)
	if (!secret) {
		if (process.env.NODE_ENV === 'development') {
			console.warn('[Turnstile] TURNSTILE_SECRET_KEY no definida — saltando verificación en desarrollo');
			return { success: true };
		}
		return { success: false, errorCodes: ['missing-secret'] };
	}

	const body = new URLSearchParams({
		secret,
		response: token,
		...(ip ? { remoteip: ip } : {}),
	});

	try {
		const res = await fetch(VERIFY_URL, {
			method: 'POST',
			body,
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			// No cachear nunca esta llamada
			cache: 'no-store',
		});

		const data = (await res.json()) as {
			success: boolean;
			'error-codes'?: string[];
		};

		return {
			success: data.success,
			errorCodes: data['error-codes'],
		};
	} catch {
		return { success: false, errorCodes: ['network-error'] };
	}
}
