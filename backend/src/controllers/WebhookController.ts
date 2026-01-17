import { Request, Response } from 'express';
import Stripe from 'stripe';
import { Order } from '../models';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!; // Lo obtienes de la CLI de Stripe o el Dashboard

export const handleStripeWebhook = async (req: Request, res: Response) => {
	const sig = req.headers['stripe-signature']!;
	let event;

	try {
		event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
	} catch (err: any) {
		res.status(400).send(`Webhook Error: ${err.message}`);
		return;
	}

	if (event.type === 'payment_intent.succeeded') {
		const paymentIntent = event.data.object as Stripe.PaymentIntent;
		const orderId = paymentIntent.metadata.orderId;

		// 1. Validamos si existe el orderId antes de llamar a Sequelize
		if (!orderId) {
			console.log("ℹ️ Evento recibido de Stripe, pero sin 'orderId' en metadata. Ignorando...");
			res.json({ received: true });
			return;
		}

		try {
			// 2. Si existe, procedemos a actualizar
			const [updatedRows] = await Order.update(
				{ status: 'pagado', isPaid: true, paidAt: new Date() },
				{ where: { id: orderId } },
			);

			if (updatedRows === 0) {
				console.log(`⚠️ Se recibió el pago pero no se encontró la Orden ID: ${orderId}`);
			} else {
				console.log(`✅ Orden ${orderId} actualizada a PAGADO satisfactoriamente.`);
			}
		} catch (dbError) {
			console.error('❌ Error al actualizar la orden en DB:', dbError);
			res.status(500).json({ error: 'Error interno al procesar el pago' });
			return;
		}
	}

	res.json({ received: true });
};
