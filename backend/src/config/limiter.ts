import { rateLimit } from 'express-rate-limit';

export const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutos
	limit: 200, // Límite de 200 peticiones por ventana
	standardHeaders: 'draft-7', // Retorna info de límite en headers (RateLimit-Limit, etc.)
	legacyHeaders: false, // Desactiva los headers antiguos (X-RateLimit-*)
	message: { error: 'Has alcanzado el límite de peticiones, intenta de nuevo en 15 minutos' },
	// Al usar 'trust proxy' en app.ts, express-rate-limit ya detectará
	// automáticamente la IP correcta del usuario desde X-Forwarded-For.
});

export const authLimiter = rateLimit({
	windowMs: 60 * 60 * 1000, // 1 hora
	limit: 10, // Solo 10 intentos de login por hora por IP
	message: { error: 'Demasiados intentos de acceso, intenta más tarde' },
});
