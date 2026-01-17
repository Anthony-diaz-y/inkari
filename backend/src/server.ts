import colors from 'colors';
import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import uploadRouter from './routes/uploadRouter';
import { errorHandler } from './middleware/errorHandler';

// ... otras rutas

import { syncDb } from './config/db';

// Routers
import authRouter from './routes/authRouter';
import adminRouter from './routes/admin';
import clientRouter from './routes/clientRouter';
import paymentRouter from './routes/paymentRouter';
import { handleStripeWebhook } from './controllers/WebhookController';
import { initCronJobs } from './utils/cron';
//import orderRouter from './routes/orderRouter' //

const app = express();

async function connectDB() {
	try {
		await syncDb();
		console.log(colors.blue.bold('Conexión exitosa a la BD'));
	} catch (error) {
		console.log(colors.red.bold('Falló la conexión a la BD'));
		console.error(error);
	}
}

connectDB();
initCronJobs();

// 1. RUTA DEL WEBHOOK (Antes de express.json)
// Usamos express.raw para que Stripe pueda validar la integridad del paquete
app.post('/api/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);

// Middlewares
app.use(cors());
app.use(morgan('dev'));

app.use(express.json());

// Rutas
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/client', clientRouter);
app.use('/api/payment', paymentRouter);
//app.use('/api/orders', orderRouter) //

// Middleware de manejo de errores
app.use(errorHandler);

export default app;
