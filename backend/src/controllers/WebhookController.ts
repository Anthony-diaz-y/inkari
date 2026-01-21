import { Request, Response } from 'express';
import Stripe from 'stripe';
import { Coupon, Order, OrderItem, Product, User } from '../models';
import sequelize from '../config/db';
import { EmailService } from '../emails/OrderMail';
import { logActivity } from '../utils/logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const handleStripeWebhook = async (req: Request, res: Response) => {
	const sig = req.headers['stripe-signature'];
	if (!sig) return res.status(400).send('Falta la firma');

	let event: Stripe.Event;

	try {
		event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
	} catch (err: any) {
		return res.status(400).send(`Webhook Error: ${err.message}`);
	}

	// Usamos Switch para manejar distintos eventos de Stripe
	switch (event.type) {
		// --- CASO 1: PAGO DE ORDEN (CAFÉ/COMIDA) ---
		case 'payment_intent.succeeded': {
			const intent = event.data.object as any;
			const paymentIntent = event.data.object as Stripe.PaymentIntent;
			const { orderId, tempPassword, karisToEarn } = paymentIntent.metadata;

			if (!orderId) break;

			const t = await sequelize.transaction();
			try {
				const order = await Order.findByPk(orderId, {
					include: [
						{ model: OrderItem, as: 'items' },
						{ model: User, as: 'user' },
					],
					transaction: t,
				});

				if (!order || order.isPaid) {
					await t.rollback();
					break;
				}

				// 1. Validación de Stock (Tu lógica original)
				for (const item of order.items) {
					const product = await Product.findByPk(item.productId, { transaction: t });
					if (!product || product.stock < item.quantity) {
						await order.update({ status: 'error_stock', paymentIntentId: paymentIntent.id }, { transaction: t });
						await logActivity('STOCK_AGOTADO', `Error en orden #${order.orderNumber}`, order.userId);
						await t.commit();
						res.json({ received: true });
						return;
					}
				}

				// 2. Descuento de Stock
				for (const item of order.items) {
					await Product.decrement('stock', { by: item.quantity, where: { id: item.productId }, transaction: t });
				}

				// 3. --- LÓGICA DE KARIS (FIDELIZACIÓN) ---
				const karis = parseInt(karisToEarn || '0');
				// Si el usuario es Prime, gana DOBLE (2 Karis por S/ 1), sino gana 1.
				const multiplier = order.user.isPrime ? 2 : 1;
				const karisEarned = karis * multiplier;

				// 4. Actualizar Orden y Usuario
				await order.update({ status: 'pagado', isPaid: true, paymentIntentId: paymentIntent.id }, { transaction: t });
				if (karisEarned > 0) {
					await order.user.increment('karis', { by: karisEarned, transaction: t });
				}

				// 5. Cupón (Tu lógica original)
				if (order.couponCode) {
					const coupon = await Coupon.findOne({ where: { code: order.couponCode.toUpperCase() }, transaction: t });
					if (coupon) await coupon.increment('usedCount', { transaction: t });
				}

				await t.commit();

				// 6. Post-transacción
				await logActivity('PAGO_RECIBIDO', `Orden #${order.orderNumber} pagada. +${karisEarned} Karis.`, order.userId);
				EmailService.sendOrderConfirmation({
					email: order.user.email,
					orderNumber: order.orderNumber,
					total: Number(order.total),
					tempPassword: tempPassword || undefined,
				});
			} catch (error) {
				if (t) await t.rollback();
				console.error('Error:', error);
				return res.status(500).json({ error: 'Internal Error' });
			}
			break;
		}

		// --- CASO 2: ACTIVACIÓN/RENOVACIÓN DE INKARI PRIME ---
		case 'invoice.payment_succeeded': {
			const invoice = event.data.object as any;
			const customerId = invoice.customer as string;

			// 1. Buscamos el ID de suscripción de forma más robusta
			let subscriptionId = typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id;

			// Si no está en la raíz, lo buscamos en las líneas de la factura
			if (!subscriptionId && invoice.lines?.data?.[0]?.subscription) {
				subscriptionId = invoice.lines.data[0].subscription;
			}

			// 2. Si es una factura de suscripción, el billing_reason nos da la pista definitiva
			const isSubscriptionInvoice =
				invoice.billing_reason === 'subscription_create' || invoice.billing_reason === 'subscription_cycle' || !!subscriptionId;

			if (!isSubscriptionInvoice) {
				console.log('Invoice sin suscripción (pago único). Saltando...');
				break;
			}

			// Buscamos al usuario...
			const user = await User.findOne({ where: { stripeCustomerId: customerId } });

			if (user) {
				const isFirstPayment = invoice.billing_reason === 'subscription_create';
				const lineItem = invoice.lines?.data[0];
				const periodEnd = lineItem?.period?.end;

				await user.update({
					isPrime: true,
					subscriptionStatus: 'active',
					stripeSubscriptionId: subscriptionId, // Guardamos el ID que recuperamos
					karis: isFirstPayment ? user.karis + 10 : user.karis,
					primeValidUntil: periodEnd ? new Date(periodEnd * 1000) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
				});

				await logActivity('PRIME_SUSCRIPCION', `Membresía Prime activada para ${user.email}`, user.id);
				console.log(`✅ Membresía Prime activada para: ${user.email}`);
			}
			break;
		}

		// --- CASO 3: CANCELACIÓN O FALLO DE PAGO PRIME ---
		case 'customer.subscription.deleted':
		case 'invoice.payment_failed': {
			const subscription = event.data.object as Stripe.Subscription;
			const user = await User.findOne({ where: { stripeSubscriptionId: subscription.id } });

			if (user) {
				await user.update({
					isPrime: false,
					subscriptionStatus: event.type === 'invoice.payment_failed' ? 'past_due' : 'canceled',
				});
				await logActivity('PRIME_CANCELACION', `Membresía Prime suspendida para ${user.email}`, user.id);
			}
			break;
		}
	}

	res.json({ received: true });
};
