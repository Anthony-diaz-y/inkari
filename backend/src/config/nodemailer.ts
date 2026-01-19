import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

type TransportConfig = {
	host: string;
	port: number;
	auth: {
		user: string;
		pass: string;
	};
};

const config = (): any => {
	return {
		host: process.env.EMAIL_HOST, // live.smtp.mailtrap.io
		port: Number(process.env.EMAIL_PORT), // 587
		auth: {
			user: process.env.EMAIL_USER,
			pass: process.env.EMAIL_PASS,
		},
		// Añade estas opciones para evitar el ETIMEDOUT
		connectionTimeout: 10000, // 10 segundos
		greetingTimeout: 10000,
		socketTimeout: 10000,
		secure: false, // false para puerto 587 (usa STARTTLS)
		tls: {
			// Ayuda a negociar la conexión en entornos restringidos
			rejectUnauthorized: false,
			minVersion: 'TLSv1.2',
		},
	};
};

export const transport = nodemailer.createTransport(config());
