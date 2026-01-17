import { transport } from '../config/nodemailer';

export class EmailService {
	static sendOrderConfirmation = async (data: { email: string; orderNumber: string; total: number; tempPassword?: string }) => {
		await transport.sendMail({
			from: '"Inkari Cafetería" <no-reply@herirt.dev>',
			to: data.email,
			subject: `Confirmación de Pedido ${data.orderNumber}`,
			html: `
        <h1>¡Gracias por tu compra en Inkari!</h1>
        <p>Tu pedido <b>${data.orderNumber}</b> ha sido procesado con éxito.</p>
        <p>Total pagado: <b>S/ ${data.total}</b></p>
        ${
					data.tempPassword
						? `
          <div style="background: #f4f4f4; padding: 15px; border-radius: 5px;">
            <p>Hemos creado una cuenta para ti. Puedes ver tu historial con estos datos:</p>
            <p><b>Usuario:</b> ${data.email}</p>
            <p><b>Contraseña temporal:</b> ${data.tempPassword}</p>
          </div>
        `
						: ''
				}
        <p>¡Te esperamos pronto!</p>
      `,
		});
	};
}
