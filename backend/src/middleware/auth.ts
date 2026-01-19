import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/auth/User';

declare global {
	namespace Express {
		interface Request {
			user?: User;
		}
	}
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
	// LOGS PARA PRODUCCIÓN
	console.log('--- INTENTO DE AUTH ---');
	console.log('Cookie Header:', req.headers.cookie); // Ver si llega la tira de texto de cookies
	console.log('Cookies Parseadas:', req.cookies); // Ver si cookie-parser la leyó

	let token = '';
	const bearer = req.headers.authorization;

	if (bearer?.startsWith('Bearer ')) {
		token = bearer.split(' ')[1];
	} else if (req.cookies?.INKARI_TOKEN) {
		token = req.cookies.INKARI_TOKEN;
	}

	if (!token) {
		console.log('ERROR: Token no encontrado en la petición');
		return res.status(401).json({ error: 'No Autorizado - Sesión no encontrada' });
	}

	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		console.log('Token decodificado PRODUCCION:', decoded);
		if (typeof decoded === 'object' && decoded.id) {
			const user = await User.findByPk(decoded.id, {
				attributes: ['id', 'name', 'email', 'role', 'status'], // Agregamos role y status
			});

			// Verificar que el usuario existe
			if (!user) {
				res.status(401).json({ error: 'Token no válido' });
				return;
			}

			// Verificar el estado del usuario
			if (user.status === 'banned') {
				res.status(403).json({ error: 'Tu cuenta ha sido suspendida. Contacta con soporte.' });
				return;
			}

			if (user.status === 'inactive') {
				res.status(403).json({ error: 'Tu cuenta está inactiva. Contacta con soporte.' });
				return;
			}

			req.user = user;

			next();
		}
	} catch (error) {
		res.status(500).json({ error: 'Error en el servidor' });
	}
};

export const authenticateOptional = async (req: Request, res: Response, next: NextFunction) => {
	const bearer = req.headers.authorization;

	// Si no hay token, no hay error. Simplemente pasamos al siguiente como invitado
	if (!bearer) {
		return next();
	}

	const [, token] = bearer.split(' ');

	if (!token) {
		return next();
	}

	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET!);
		if (typeof decoded === 'object' && decoded.id) {
			const user = await User.findByPk(decoded.id, {
				attributes: ['id', 'name', 'email', 'role', 'status'],
			});

			// Si el usuario existe y no está baneado, lo inyectamos
			if (user && user.status !== 'banned' && user.status !== 'inactive') {
				req.user = user;
			}
		}
		next();
	} catch (error) {
		// Si el token es inválido, ignoramos el error y seguimos como invitado
		next();
	}
};

// Obligar a estar logueado
export const isAuth = (req: Request, res: Response, next: NextFunction) => {
	if (!req.user) {
		return res.status(401).json({ error: 'Debes iniciar sesión para realizar esta acción' });
	}
	next();
};
