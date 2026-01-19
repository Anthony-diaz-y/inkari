import { transport } from '../config/nodemailer';

type EmailType = {
	name: string;
	email: string;
	token: string;
};

const MAIL_DOMAIN = process.env.MAIL_DOMAIN || 'herirt.dev';
const FRONTEND_URL = process.env.FRONTEND_URL_PROD || `https://app.${MAIL_DOMAIN}`;
const LOGO_URL = `https://app.${MAIL_DOMAIN}/logo-inkari.png`;

export class AuthEmail {
	private static getTemplate(title: string, message: string, buttonText: string, buttonUrl: string, token: string) {
		return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 10px; overflow: hidden;">
        <div style="background-color: #ffffff; padding: 20px; text-align: center; border-bottom: 2px solid #f1f1f1;">
          <img src="${LOGO_URL}" alt="Inkari Logo" style="width: 120px; height: auto;">
        </div>

        <div style="padding: 40px 30px; background-color: #ffffff;">
          <h1 style="color: #333; font-size: 24px; margin-bottom: 20px; text-align: center;">${title}</h1>
          <p style="color: #666; font-size: 16px; line-height: 1.5; text-align: center;">${message}</p>

          <div style="margin: 30px 0; padding: 20px; background-color: #fcf9f5; border-radius: 8px; border: 1px dashed #d7ccc8; text-align: center;">
            <p style="margin: 0; color: #5d4037; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Tu código de verificación</p>
            <h2 style="margin: 10px 0 0 0; color: #5d4037; font-size: 32px; letter-spacing: 5px;">${token}</h2>
          </div>

          <div style="text-align: center; margin-top: 30px;">
            <a href="${buttonUrl}" style="background-color: #5d4037; color: white; padding: 15px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">${buttonText}</a>
          </div>
          
          <p style="color: #999; font-size: 13px; text-align: center; margin-top: 25px;">
            Si el botón no funciona, copia y paste este enlace: <br>
            <span style="color: #5d4037;">${buttonUrl}</span>
          </p>
        </div>

        <div style="background-color: #f8f9fa; padding: 20px; text-align: center; color: #999; font-size: 12px;">
          <p style="margin: 5px 0;">Inkari Cafetería - Lima, Perú</p>
          <p style="margin: 5px 0;">&copy; ${new Date().getFullYear()} Inkari. Todos los derechos reservados.</p>
        </div>
      </div>
    `;
	}

	static sendConfirmationEmail = async (user: EmailType) => {
		await transport.sendMail({
			from: `"Inkari" <no-reply@${MAIL_DOMAIN}>`,
			to: user.email,
			subject: 'Inkari - Confirma tu cuenta',
			html: this.getTemplate(
				`¡Hola ${user.name}!`,
				'Has creado tu cuenta en Inkari. Para completar tu registro y empezar a disfrutar, por favor confirma tu cuenta usando el código de abajo.',
				'Confirmar mi cuenta',
				`${FRONTEND_URL}/auth/confirm-account`,
				user.token,
			),
		});
	};

	static sendPasswordResetToken = async (user: EmailType) => {
		await transport.sendMail({
			from: `"Inkari" <no-reply@${MAIL_DOMAIN}>`,
			to: user.email,
			subject: 'Inkari - Restablece tu contraseña',
			html: this.getTemplate(
				'¿Olvidaste tu contraseña?',
				`Hola ${user.name}, recibimos una solicitud para restablecer tu contraseña. Ingresa el siguiente código en la página de recuperación.`,
				'Restablecer contraseña',
				`${FRONTEND_URL}/auth/new-password`,
				user.token,
			),
		});
	};
}
