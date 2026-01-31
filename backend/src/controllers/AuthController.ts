import { Request, Response } from 'express';
import { AuthEmail } from '../emails/AuthEmail';
import { User } from '../models';
import { checkPassword, hashPassword } from '../utils/auth';
import { generateJWT } from '../utils/jwt';
import { generateToken } from '../utils/token';
import https from 'https';

export class AuthController {
	static createAccount = async (req: Request, res: Response) => {
		const { name, email, password, phone, dni } = req.body;

		// Validaciones
		if (!phone) return res.status(422).json({ error: 'El número de teléfono es obligatorio' });
		if (!dni) return res.status(422).json({ error: 'El DNI es obligatorio' });
		if (!email) return res.status(422).json({ error: 'El correo electrónico es obligatorio' });

		try {
			// Verificaciones
			const [emailExists, phoneExists, dniExists] = await Promise.all([
				User.findOne({ where: { email } }),
				User.findOne({ where: { phone } }),
				User.findOne({ where: { dni } }),
			]);

			if (emailExists) return res.status(409).json({ error: 'Este correo electrónico ya está registrado' });
			if (phoneExists) return res.status(409).json({ error: 'Este número de teléfono ya está registrado' });
			if (dniExists) return res.status(409).json({ error: 'El DNI ingresado ya pertenece a una cuenta' });

			// Creación del usuario con bono de bienvenida
			const user = new User({
				name,
				email,
				phone,
				dni,
				karis: 10, // 10 karis de bienvenida
			});

			user.password = await hashPassword(password);
			user.token = generateToken();

			await user.save();

			// Envio de email
			try {
				await AuthEmail.sendConfirmationEmail({
					name: user.name,
					email: user.email,
					token: user.token,
				});
			} catch (mailErr) {
				// Logeamos el error pero el usuario ya fue creado exitosamente
				console.error('Error enviando email de confirmación:', mailErr);
			}

			// Respuesta exitosa detallada
			res.status(201).json({
				message: 'Cuenta creada con éxito. ¡Has recibido 10 Karis de bienvenida!',
				userId: user.id,
			});
		} catch (error) {
			console.error('Error en createAccount:', error);
			res.status(500).json({ error: 'Hubo un error al procesar tu registro. Inténtalo más tarde.' });
		}
	};

	static confirmAccount = async (req: Request, res: Response) => {
		const { token } = req.body;

		const user = await User.findOne({
			where: {
				token,
			},
		});

		if (!user) {
			res.status(401).json({ error: 'Token no valido' });
			return;
		}

		user.confirmed = true;
		user.token = null;
		await user.save();

		res.json('Cuenta confirmada');
	};

	static login = async (req: Request, res: Response) => {
		const { email, password } = req.body;

		const user = await User.findOne({
			// SELECT * FROM USER WHERE EMAIL = EMAIL
			where: {
				email,
			},
		});

		if (!user) {
			res.status(404).json({ error: 'Usuario no encontrado' }); // 404: Not found
			return;
		}

		if (!user.confirmed) {
			res.status(403).json({ error: 'La cuenta no ha sido confirmada' });
			return;
		}

		const isPasswordCorrect = await checkPassword(password, user.password);

		if (!isPasswordCorrect) {
			res.status(401).json({ error: 'Password incorrecto' });
			return;
		}

		const token = generateJWT(user.id);

		const origin = req.get('origin') || '';
		let cookieDomain = undefined; // Por defecto para localhost

		if (process.env.NODE_ENV === 'production') {
			if (origin.includes('herirt.dev')) {
				cookieDomain = '.herirt.dev';
			} else if (origin.includes('inkari.shop')) {
				cookieDomain = '.inkari.shop';
			}
		}

		res.cookie('INKARI_TOKEN', token, {
			httpOnly: true,
			secure: true,
			sameSite: 'lax',
			maxAge: 7 * 24 * 60 * 60 * 1000,
			path: '/',
			...(cookieDomain && { domain: cookieDomain }),
		});

		res.json(token);
	};

	// Login con Google OAuth
	static googleLogin = async (req: Request, res: Response) => {
		const { token } = req.body;

		if (!token) {
			res.status(400).json({ error: 'Token no proporcionado' });
			return;
		}

		try {
			// Obtener información del usuario desde la API de Google usando el access token
			const userInfo = await new Promise<any>((resolve, reject) => {
				const options = {
					headers: {
						Authorization: `Bearer ${token}`,
					},
				};

				const req = https.get('https://www.googleapis.com/oauth2/v2/userinfo', options, (res) => {
					let data = '';

					res.on('data', (chunk) => {
						data += chunk;
					});

					res.on('end', () => {
						// Log para debugging
						if (process.env.NODE_ENV === 'development') {
							console.log('Google API Response Status:', res.statusCode);
							console.log('Google API Response Data:', data.substring(0, 200));
						}

						if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
							try {
								const parsed = JSON.parse(data);
								resolve(parsed);
							} catch (parseError) {
								reject(new Error(`Error al parsear respuesta de Google: ${parseError}`));
							}
						} else {
							// Intentar parsear el error de Google
							let errorData;
							try {
								errorData = JSON.parse(data);
							} catch {
								errorData = { message: data || `Status code: ${res.statusCode}` };
							}
							reject(
								new Error(
									`Error de Google API (${res.statusCode}): ${errorData.error?.message || errorData.message || 'Error desconocido'}`,
								),
							);
						}
					});
				});

				req.on('error', (error) => {
					reject(new Error(`Error de conexión con Google: ${error.message}`));
				});

				req.setTimeout(10000, () => {
					req.destroy();
					reject(new Error('Timeout al conectar con Google API'));
				});
			});

			const { email, name } = userInfo;

			if (!email) {
				res.status(400).json({ error: 'El email es requerido' });
				return;
			}

			// Buscar usuario existente
			let user = await User.findOne({ where: { email } });
			let isNewUser = false;

			// Si no existe, crear nuevo usuario
			if (!user) {
				isNewUser = true;
				user = new User({
					email,
					name: name || 'Usuario Google',
					confirmed: true,
					karis: 10, // Bono de bienvenida
					password: await hashPassword(Math.random().toString(36).slice(-16)),
				});
				await user.save();
			}

			// Generar y retornar JWT
			const tokenJWT = generateJWT(user.id);

			const origin = req.get('origin') || '';
			let cookieDomain = undefined; // Por defecto para localhost

			if (process.env.NODE_ENV === 'production') {
				if (origin.includes('herirt.dev')) {
					cookieDomain = '.herirt.dev';
				} else if (origin.includes('inkari.shop')) {
					cookieDomain = '.inkari.shop';
				}
			}

			res.cookie('INKARI_TOKEN', tokenJWT, {
				httpOnly: true,
				secure: true,
				sameSite: 'lax',
				maxAge: 7 * 24 * 60 * 60 * 1000,
				path: '/',
				...(cookieDomain && { domain: cookieDomain }),
			});

			res.json({
				token: tokenJWT,
				message: isNewUser ? '¡Bienvenido a Inkari! Has recibido 10 Karis de regalo.' : 'Sesión iniciada correctamente',
			});
		} catch (error) {
			console.error('Error en googleLogin:', error);
			const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
			res.status(401).json({
				error: 'Token de Google no válido',
				details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
			});
		}
	};

	static forgotPassword = async (req: Request, res: Response) => {
		const { email } = req.body;

		const user = await User.findOne({
			where: {
				email,
			},
		});

		if (!user) {
			res.status(404).json({ error: 'Usuario no encontrado' });
			return;
		}

		user.token = generateToken();

		await user.save();

		await AuthEmail.sendPasswordResetToken({ name: user.name, email: user.email, token: user.token });

		res.json('Revisa tu email para instrucciones');
	};

	static validateToken = async (req: Request, res: Response) => {
		const { token } = req.body;

		const tokenExists = await User.findOne({
			where: {
				token,
			},
		});

		if (!tokenExists) {
			res.status(404).json({ error: 'Token no valido' });
			return;
		}

		res.json('Token valido');
	};

	static resetPasswordWithToken = async (req: Request, res: Response) => {
		const { token } = req.params;
		const { password } = req.body;

		const user = await User.findOne({
			where: {
				token,
			},
		});

		console.log({ token, user });

		if (!user) {
			res.status(404).json({ error: 'Token no valido' });
			return;
		}

		user.password = await hashPassword(password);
		user.token = null;

		await user.save();

		res.json('Password reestablecido correctamente');
	};

	static user = async (req: Request, res: Response) => {
		res.json(req.user);
	};

	static updateCurrentUserPassword = async (req: Request, res: Response) => {
		const { current_password, new_password } = req.body;
		const { id } = req.user;

		const user = await User.findByPk(id);

		const isPasswordCorrect = await checkPassword(current_password, user.password);

		if (!isPasswordCorrect) {
			res.status(401).json({ error: 'El password actual es incorrecto' });
			return;
		}

		user.password = await hashPassword(new_password);

		await user.save();

		res.json('El password se modifico correctamente');
	};

	static checkPassword = async (req: Request, res: Response) => {
		const { password } = req.body;
		const { id } = req.user;

		const user = await User.findByPk(id);

		const isPasswordCorrect = await checkPassword(password, user.password);

		if (!isPasswordCorrect) {
			res.status(401).json({ error: 'El password actual es incorrecto' });
			return;
		}

		res.json('Password Correcto');
	};

	static updateProfile = async (req: Request, res: Response) => {
		const { id } = req.user;
		const { birthYear, address } = req.body;

		const user = await User.findByPk(id);
		if (!user) {
			res.status(404).json({ error: 'Usuario no encontrado' });
			return;
		}

		user.birthYear = birthYear ?? user.birthYear;
		user.address = address ?? user.address;

		await user.save();
		res.json('Perfil actualizado');
	};

	static resendToken = async (req: Request, res: Response) => {
		const { email } = req.body;

		if (!email) {
			return res.status(422).json({ error: 'El email es obligatorio' });
		}

		try {
			const user = await User.findOne({ where: { email } });

			if (!user) {
				return res.status(404).json({ error: 'El usuario no existe' });
			}

			if (user.confirmed) {
				return res.status(403).json({ error: 'Esta cuenta ya ha sido confirmada' });
			}

			// Generar nuevo token y actualizar
			user.token = generateToken();
			await user.save();

			// Reenviar el email
			await AuthEmail.sendConfirmationEmail({
				name: user.name,
				email: user.email,
				token: user.token,
			});

			res.json({ message: 'Se ha enviado un nuevo código a tu email' });
		} catch (error) {
			console.error('Error en resendToken:', error);
			res.status(500).json({ error: 'Hubo un error al reenviar el código' });
		}
	};

	static logout = async (req: Request, res: Response) => {
		const origin = req.get('origin') || '';
		let cookieDomain = undefined; // Por defecto para localhost

		if (process.env.NODE_ENV === 'production') {
			if (origin.includes('herirt.dev')) {
				cookieDomain = '.herirt.dev';
			} else if (origin.includes('inkari.shop')) {
				cookieDomain = '.inkari.shop';
			}
		}

		res.clearCookie('INKARI_TOKEN', {
			path: '/',
			secure: true,
			sameSite: 'lax',
			...(cookieDomain && { domain: cookieDomain }),
		});

		res.json({ message: 'Sesión cerrada correctamente' });
	};
}
