import { Request, Response } from 'express';
import Stripe from 'stripe';

// Inicializamos Stripe con tu versión de API (puedes usar la más reciente)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
	apiVersion: '2025-12-15.clover', // O la versión actual disponible en tu dashboard
});

export const createPaymentIntent = async (req: Request, res: Response) => {
	try {
		const { items } = req.body;

		// TODO: Aquí deberías buscar en tu base de datos (Sequelize)
		// los precios reales de cada item en 'items'
		// Ejemplo: const product = await Product.findByPk(item.id);

		// Stripe espera el monto en CENTAVOS (Soles * 100 o USD * 100)
		// Si un café cuesta 15.00, debes enviar 1500
		const amount = 1500;

		const paymentIntent = await stripe.paymentIntents.create({
			amount: amount,
			currency: 'pen', // Soles peruanos para Inkari
			automatic_payment_methods: {
				enabled: true,
			},
			metadata: {
				// Puedes guardar info extra como el ID del usuario o de la orden
				userId: req.user?.id || 'guest',
			},
		});

		res.status(200).json({
			clientSecret: paymentIntent.client_secret,
		});
	} catch (error: any) {
		res.status(500).json({ message: error.message });
	}
};
