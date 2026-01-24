import { MailService } from '../services/MailService';

const MAIL_DOMAIN = process.env.MAIL_DOMAIN || 'herirt.dev';

const LOGO_URL = `https://app.${MAIL_DOMAIN}/logo-inkari.png`;

export class EmailService {
	// Envía email de confirmación de pedido
	static sendOrderConfirmation = async (data: {
		email: string;
		orderNumber: string;
		total: number;
		tempPassword?: string;
		address?: string;
	}) => {
		const totalAmount = Number(data.total);

		if (isNaN(totalAmount)) {
			console.error('❌ Error: El total de la orden no es un número válido:', data.total);
		}

		try {
			const htmlContent = `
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
              <a href="https://app.${MAIL_DOMAIN}/client/orders" style="background-color: #5d4037; color: white; padding: 15px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Ver mi pedido</a>
            </div>
          </div>

          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; color: #999; font-size: 12px;">
            <p style="margin: 5px 0;">Inkari Cafetería - ${data.address && 'Al frente de Starbucks'}, Lima, Perú</p>
            <p style="margin: 5px 0;">&copy; ${new Date().getFullYear()} Inkari. Todos los derechos reservados.</p>
          </div>
        </div>
      `;

			await MailService.sendMail(data.email, `☕ Confirmación de Pedido #${data.orderNumber} - Inkari`, htmlContent);

			console.log('✅ Email de confirmación enviado a:', data.email);
		} catch (error: any) {
			console.error('❌ ERROR CRÍTICO AL ENVIAR EMAIL:');
			console.error('Mensaje:', error.message);
			console.error('Código:', error.code);
			throw error;
		}
	};
}
