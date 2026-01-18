import { Request, Response } from 'express';
import Stripe from 'stripe';
import { Coupon, Order, OrderItem, Product, User } from '../models';
import sequelize from '../config/db';
import { EmailService } from '../emails/OrderMail';
import { logActivity } from '../utils/logger';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const handleStripeWebhook = async (req: Request, res: Response) => {
	const sig = req.headers['stripe-signature']!;
	let event;

	try {
		event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
	} catch (err: any) {
		console.error(`Error de firma: ${err.message}`);
		res.status(400).send(`Webhook Error: ${err.message}`);
		return;
	}

	if (event.type === 'payment_intent.succeeded') {
		const paymentIntent = event.data.object as Stripe.PaymentIntent;
		const orderId = paymentIntent.metadata.orderId;
		const tempPassword = paymentIntent.metadata.tempPassword;

		// Validamos si existe el orderId antes de llamar a Sequelize
		if (!orderId) {
			console.log("ℹEvento recibido de Stripe, pero sin 'orderId' en metadata. Ignorando...");
			res.json({ received: true });
			return;
		}

		const t = await sequelize.transaction();

		try {
			// Buscamos la orden con sus productos
			const order = await Order.findByPk(orderId, {
				include: [
					{ model: OrderItem, as: 'items' },
					{ model: User, as: 'user' },
				],
				transaction: t,
			});

			if (!order || order.isPaid) {
				await t.rollback();
				res.json({ received: true });
				return;
			}

			// Validamos stock antes de descontar nada
			for (const item of order.items) {
				const product = await Product.findByPk(item.productId, { transaction: t });

				if (!product || product.stock < item.quantity) {
					// Si llegamos aquí, el cliente pagó pero alguien más le ganó el stock
					// Marcamos la orden para atención manual
					await order.update(
						{
							status: 'error_stock',
							paymentIntentId: paymentIntent.id,
						},
						{ transaction: t },
					);

					console.error(`STOCK INSUFICIENTE para Orden ${orderId}, Producto: ${product?.name}`);
					await t.commit();
					res.json({ received: true });
					return;
				}
			}

			// Si todo el stock está OK, descontamos y pagamos
			for (const item of order.items) {
				await Product.decrement('stock', {
					by: item.quantity,
					where: { id: item.productId },
					transaction: t,
				});
				// Buscamos el producto actualizado para ver su stock real en la transacción
				const updatedProduct = await Product.findByPk(item.productId, { transaction: t });

				// Verificamos si se agotó
				if (updatedProduct && updatedProduct.stock <= 0) {
					await logActivity(
						'STOCK_AGOTADO',
						`¡Atención! El producto ${updatedProduct.name} se ha quedado sin stock.`,
						null, // No requiere userId
					);
				}
			}

			await order.update(
				{
					status: 'pagado',
					isPaid: true,
					paidAt: new Date(),
					paymentIntentId: paymentIntent.id,
				},
				{ transaction: t },
			);

			if (order.couponCode) {
				const coupon = await Coupon.findOne({
					where: { code: order.couponCode },
					transaction: t,
				});

				if (coupon) {
					await coupon.increment('usedCount', {
						by: 1,
						transaction: t,
					});

					// Si el cupon llega a su límite se desactiva
					if (coupon.usageLimit !== null && coupon.usedCount + 1 >= coupon.usageLimit) {
						await coupon.update({ isActive: false }, { transaction: t });
						await logActivity(
							'CUPON_AGOTADO',
							`El cupón ${coupon.code} ha alcanzado su límite de usos y se ha desactivado.`,
							null,
						);
					}
				}
			}

			await t.commit();
			await logActivity('PAGO_RECIBIDO', `Pago confirmado para la orden #${order.orderNumber}`, order.userId);
			await EmailService.sendOrderConfirmation({
				email: order.user.email,
				orderNumber: order.orderNumber,
				total: order.total,
				tempPassword: tempPassword || undefined,
			});
			console.log(`Orden ${orderId} pagada y stock actualizado.`);
		} catch (error) {
			await t.rollback();
			console.error('Error procesando el pago en DB:', error);
			res.status(500).json({ error: 'Internal Server Error' });
			return;
		}
	}

	res.json({ received: true });
};
