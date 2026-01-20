import { transport } from '../config/nodemailer';

const MAIL_DOMAIN = process.env.MAIL_DOMAIN || 'herirt.dev';

const LOGO_URL = `https://app.${MAIL_DOMAIN}/logo-inkari.png`;

export class EmailService {
	static sendOrderConfirmation = async (data: { email: string; orderNumber: string; total: number; tempPassword?: string }) => {
		const totalAmount = Number(data.total);

		if (isNaN(totalAmount)) {
			console.error('❌ Error: El total de la orden no es un número válido:', data.total);
		}

		try {
			const info = await await transport.sendMail({
				from: `"Inkari Cafetería" <no-reply@${MAIL_DOMAIN}>`,
				to: data.email,
				subject: `☕ Confirmación de Pedido #${data.orderNumber} - Inkari`,
				html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 10px; overflow: hidden;">
          <div style="background-color: #ffffff; padding: 20px; text-align: center; border-bottom: 2px solid #f1f1f1;">
            <img src="${LOGO_URL}" alt="Inkari Logo" style="width: 120px; height: auto;">
          </div>

          <div style="padding: 40px 30px; background-color: #ffffff;">
            <h1 style="color: #333; font-size: 24px; margin-bottom: 20px; text-align: center;">¡Gracias por tu compra!</h1>
            <p style="color: #666; font-size: 16px; line-height: 1.5; text-align: center;">
              Hola, hemos recibido tu pedido con éxito. Estamos preparando todo para que disfrutes la mejor experiencia Inkari.
            </p>

            <div style="margin: 30px 0; padding: 20px; background-color: #fcf9f5; border-radius: 8px; border: 1px dashed #d7ccc8;">
              <p style="margin: 5px 0; color: #5d4037;"><strong>Pedido:</strong> #${data.orderNumber}</p>
              <p style="margin: 5px 0; color: #5d4037;"><strong>Total pagado:</strong> S/ ${totalAmount.toFixed(2)}</p>
            </div>

            ${
							data.tempPassword
								? `
              <div style="background: #fdf2f2; padding: 20px; border-radius: 8px; border: 1px solid #f5c6cb; margin-bottom: 30px;">
                <h2 style="color: #721c24; font-size: 18px; margin-top: 0;">¡Nueva cuenta creada!</h2>
                <p style="color: #721c24; font-size: 14px; margin-bottom: 10px;">Hemos creado una cuenta automática para que gestiones tus pedidos:</p>
                <p style="margin: 5px 0;"><strong>Usuario:</strong> ${data.email}</p>
                <p style="margin: 5px 0;"><strong>Contraseña temporal:</strong> <span style="background: #fff; padding: 2px 5px; border: 1px solid #ddd;">${data.tempPassword}</span></p>
                <p style="font-size: 12px; color: #856404; margin-top: 10px;">* Te recomendamos cambiar tu contraseña al iniciar sesión.</p>
              </div>
            `
								: ''
						}

            <div style="text-align: center; margin-top: 30px;">
              <a href="https://app.${MAIL_DOMAIN}/dashboard" style="background-color: #5d4037; color: white; padding: 15px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Ver mi pedido</a>
            </div>
          </div>

          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; color: #999; font-size: 12px;">
            <p style="margin: 5px 0;">Inkari Cafetería - Calle Ejemplo 123, Lima, Perú</p>
            <p style="margin: 5px 0;">&copy; ${new Date().getFullYear()} Inkari. Todos los derechos reservados.</p>
          </div>
        </div>
      `,
			});

			console.log('✅ Email enviado con éxito:', info.messageId);
			return info;
		} catch (error: any) {
			console.error('❌ ERROR CRÍTICO AL ENVIAR EMAIL:');
			console.error('Mensaje:', error.message);
			console.error('Código:', error.code);
			console.error('Comando:', error.command);
			// Esto nos dirá si es un error de autenticación (4xx) o de conexión (ECONNREFUSED)
			throw error;
		}
	};
}
