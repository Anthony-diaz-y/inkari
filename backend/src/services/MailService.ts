import * as brevo from '@getbrevo/brevo';

export class MailService {
	private static apiInstance: brevo.TransactionalEmailsApi;
	private static isConfigured: boolean = false;
	private static senderEmail: string;
	private static senderName: string;

	static initialize() {
		const brevoApiKey = process.env.BREVO_API_KEY?.trim();
		const brevoSenderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
		const brevoSenderName = process.env.BREVO_SENDER_NAME?.trim() || 'Inkari Cafetería';

		if (brevoApiKey && brevoSenderEmail) {
			try {
				this.isConfigured = true;
				this.senderEmail = brevoSenderEmail;
				this.senderName = brevoSenderName;

				this.apiInstance = new brevo.TransactionalEmailsApi();
				(this.apiInstance as any).authentications.apiKey.apiKey = brevoApiKey;

				console.log('Brevo Mail Service configurado correctamente');
			} catch (error) {
				console.error('Error al configurar Brevo:', error);
				this.isConfigured = false;
			}
		} else {
			this.isConfigured = false;
			console.warn('Brevo no configurado. Configura BREVO_API_KEY y BREVO_SENDER_EMAIL en .env');
		}
	}

	static async sendMail(email: string, title: string, body: string) {
		if (!this.isConfigured) {
			console.error('Servicio de correo no configurado');
			throw new Error('Servicio de correo no configurado. Configura BREVO_API_KEY y BREVO_SENDER_EMAIL.');
		}

		try {
			const sendSmtpEmail = new brevo.SendSmtpEmail();

			sendSmtpEmail.subject = title;
			sendSmtpEmail.htmlContent = body;
			sendSmtpEmail.textContent = body.replace(/<[^>]*>/g, '');
			sendSmtpEmail.sender = {
				name: this.senderName,
				email: this.senderEmail,
			};
			sendSmtpEmail.to = [{ email }];

			const timeoutPromise = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('Connection timeout')), 30000));

			const sendPromise = this.apiInstance.sendTransacEmail(sendSmtpEmail);
			const result = await Promise.race([sendPromise, timeoutPromise]);

			console.log('Email enviado exitosamente a:', email);
			return result;
		} catch (error: any) {
			console.error('ERROR Brevo - Detalles:');
			console.error('Mensaje:', error.message || 'Error desconocido');
			console.error('Código:', error.code);
			if (error.response) {
				console.error('Respuesta:', error.response);
			}
			if (error.body) {
				console.error('Detalle técnico de Brevo:', JSON.stringify(error.body, null, 2));
			} else {
				console.error('Mensaje:', error.message);
			}
			throw error;
		}
	}

	static isMailConfigured(): boolean {
		return this.isConfigured;
	}
}
