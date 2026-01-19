import { Request, Response } from 'express';
import Stripe from 'stripe';
import { Coupon, Order, OrderItem, Product, User } from '../models';
import sequelize from '../config/db';
import { EmailService } from '../emails/OrderMail';
import { logActivity } from '../utils/logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const handleStripeWebhook = async (req: Request, res: Response) => {
	const sig = req.headers['stripe-signature'];

	if (!sig) {
		res.status(400).send('Falta la firma de Stripe');
		return;
	}

	let event: Stripe.Event;

	try {
		event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
	} catch (err: any) {
		console.error(`Error de firma: ${err.message}`);
		res.status(400).send(`Webhook Error: ${err.message}`);
		return;
	}

	// Solo procesamos si el pago fue exitoso
	if (event.type === 'payment_intent.succeeded') {
		const paymentIntent = event.data.object as Stripe.PaymentIntent;
		const { orderId, tempPassword } = paymentIntent.metadata;

		if (!orderId) {
			console.log('ℹEvento sin orderId en metadata. Ignorando...');
			res.json({ received: true });
			return;
		}

		const t = await sequelize.transaction();

		try {
			const order = await Order.findByPk(orderId, {
				include: [
					{ model: OrderItem, as: 'items' },
					{ model: User, as: 'user' },
				],
				transaction: t,
			});

			// Si la orden no existe o ya fue pagada
			if (!order || order.isPaid) {
				await t.rollback();
				res.json({ received: true });
				return;
			}

			// VALIDACIÓN PREVIA DE STOCK
			for (const item of order.items) {
				const product = await Product.findByPk(item.productId, { transaction: t });

				if (!product || product.stock < item.quantity) {
					// Caso crítico: Pagó pero no hay stock
					await order.update({ status: 'error_stock', paymentIntentId: paymentIntent.id }, { transaction: t });

					await logActivity('STOCK_AGOTADO', `Error de stock en orden pagada #${order.orderNumber}. Requiere atención manual.`);
					await t.commit(); // Guardamos el cambio de estado a 'error_stock'
					res.json({ received: true });
					return;
				}
			}

			// DESCUENTO DE STOCK Y REGISTROS
			for (const item of order.items) {
				await Product.decrement('stock', {
					by: item.quantity,
					where: { id: item.productId },
					transaction: t,
				});

				const updatedProduct = await Product.findByPk(item.productId, { transaction: t });
				if (updatedProduct && updatedProduct.stock <= 0) {
					await logActivity('STOCK_AGOTADO', `El producto ${updatedProduct.name} se ha agotado.`, undefined);
				}
			}

			// ACTUALIZAR ORDEN
			await order.update(
				{
					status: 'pagado',
					isPaid: true,
					paymentIntentId: paymentIntent.id,
				},
				{ transaction: t },
			);

			// GESTIÓN DE CUPÓN
			if (order.couponCode) {
				const coupon = await Coupon.findOne({
					where: { code: order.couponCode.toUpperCase() },
					transaction: t,
				});

				if (coupon) {
					await coupon.increment('usedCount', { by: 1, transaction: t });

					// Verificar si se agotó el cupón con este uso
					if (coupon.usageLimit !== null && coupon.usedCount + 1 >= coupon.usageLimit) {
						await coupon.update({ isActive: false }, { transaction: t });
						await logActivity('CUPON_AGOTADO', `Cupón ${coupon.code} agotado y desactivado.`);
					}
				}
			}

			await t.commit();

			// ACCIONES POST-TRANSACCIÓN
			await logActivity('PAGO_RECIBIDO', `Pago confirmado para la orden #${order.orderNumber}`, order.userId);

			// Enviamos el correo
			EmailService.sendOrderConfirmation({
				email: order.user.email,
				orderNumber: order.orderNumber,
				total: Number(order.total),
				tempPassword: tempPassword || undefined,
			}).catch((err) => console.error('Error enviando email:', err));

			console.log(`Orden ${orderId} procesada correctamente.`);
		} catch (error) {
			if (t) await t.rollback();
			console.error('Error procesando el pago en DB:', error);
			res.status(500).json({ error: 'Internal Server Error' });
			return;
		}
	}

	res.json({ received: true });
};
