import colors from 'colors';
import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import cookieParser from 'cookie-parser';

// Configuraciones y Utils
import { syncDb } from './config/db';
import { initCronJobs } from './utils/cron';
import { errorHandler } from './middleware/errorHandler';
import { MailService } from './services/MailService';

// Routers
import authRouter from './routes/authRouter';
import publicRouter from './routes/publicRouter';
import adminRouter from './routes/admin';
import clientRouter from './routes/clientRouter';
import paymentRouter from './routes/paymentRouter';
import uploadRouter from './routes/uploadRouter';
import customizationPublicRouter from './routes/customizationRouter';

// Webhook Controller
import { handleStripeWebhook } from './controllers/WebhookController';

const app = express();
app.set('trust proxy', 1);

// --- CONEXIÓN A BASE DE DATOS ---
async function connectDB() {
	try {
		await syncDb();
		console.log(colors.blue.bold('✅ Conexión exitosa a la BD'));
	} catch (error) {
		console.log(colors.red.bold('❌ Falló la conexión a la BD'));
		console.error(error);
	}
}

connectDB();
MailService.initialize();
initCronJobs();

// --- MIDDLEWARES PRE-ROUTING ---
app.post('/api/webhook', express.raw({ type: '*/*' }), handleStripeWebhook);

const corsOptions = {
	origin: function (origin, callback) {
		// Whitelist estática para mayor velocidad en dominios principales
		const staticWhitelist = [
			'https://herirt.dev',
			'https://www.herirt.dev',
			'https://inkari.shop',
			'https://www.inkari.shop',
			'http://localhost:3000',
		];

		// Regex para capturar subdominios dinámicos (ej: dev.inkari.shop)
		const dynamicInkari = /^https?:\/\/([a-z0-9-]+\.)*inkari\.shop$/;
		const dynamicHerir = /^https?:\/\/([a-z0-9-]+\.)*herirt\.dev$/;

		// Validación: agregamos la segunda regex a la condición
		if (!origin || staticWhitelist.includes(origin) || dynamicInkari.test(origin) || dynamicHerir.test(origin)) {
			callback(null, true);
		} else {
			console.log('CORS bloqueado para el origen:', origin); // Útil para debug
			callback(new Error('Not allowed by CORS'));
		}
	},
	credentials: true, // Obligatorio para enviar/recibir cookies de sesión
	methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
	allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
	exposedHeaders: ['Content-Disposition'],
};

app.use(cookieParser());
app.use(cors(corsOptions));
app.use(morgan('dev'));
app.use(express.json());

// --- RUTAS API ---
app.use('/api/auth', authRouter);
app.use('/api/customizations', customizationPublicRouter);
app.use('/api/public', publicRouter);
app.use('/api/admin', adminRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/client', clientRouter);
app.use('/api/payment', paymentRouter);

// --- MANEJO DE ERRORES ---
app.use(errorHandler);

export default app;
