import { Request, Response } from 'express';
import sequelize from '../config/db';
import {
	User,
	Order,
	OrderItem,
	Product,
	ProductSize,
	Size,
	CustomizationOption,
	OrderItemCustomization,
	Coupon,
} from '../models';
import { hashPassword } from '../utils/auth';
import Stripe from 'stripe';
import { logActivity } from '../utils/logger';
import { col, fn, Op } from 'sequelize';
import colors from 'colors';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export class OrderController {
	static createPaymentIntent = async (req: Request, res: Response) => {
		const t = await sequelize.transaction();
		try {
			const { customer, items, notes, couponCode } = req.body; // items: [{ productId, sizeId, quantity, customizations: [] }]

			let userId = null;
			let isNewUser = false;
			let tempPassword = '';
			let userInstance = null;

			// 1. GESTIÓN DE USUARIO (Invitado vs Logueado)
			if (req.user) {
				userId = req.user.id;
				userInstance = await User.findByPk(userId);
			} else {
				// Caso Invitado: Validar Email y Teléfono por separado
				const existingEmail = await User.findOne({ where: { email: customer.email } });
				if (existingEmail) {
					await t.rollback();
					res.status(409).json({ error: 'El correo ya está registrado. Por favor inicia sesión.' });
					return;
				}

				const existingPhone = await User.findOne({ where: { phone: customer.phone } });
				if (existingPhone) {
					await t.rollback();
					res.status(409).json({ error: 'El teléfono ya está registrado por otro usuario.' });
					return;
				}

				tempPassword = `Inkari${Math.floor(1000 + Math.random() * 9000)}!`;
				const hashedPassword = await hashPassword(tempPassword);
				const newUser = await User.create(
					{
						name: customer.name,
						email: customer.email,
						phone: customer.phone,
						password: hashedPassword,
						role: 'cliente',
						confirmed: true,
						address: customer.address,
					},
					{ transaction: t },
				);

				userId = newUser.id;
				userInstance = newUser;
				isNewUser = true;
			}

			// 2. CALCULAR TOTALES REALES
			let totalOrder = 0;
			const orderItemsData = [];

			for (const item of items) {
				const product = await Product.findByPk(item.productId);
				if (!product) throw new Error(`Producto ${item.productId} no encontrado`);

				let unitPrice = Number(product.basePrice);
				let sizeName = 'Estándar';

				// Incluir el modelo Size en la consulta
				if (item.sizeId) {
					const productSize = await ProductSize.findOne({
						where: {
							id: item.sizeId,
							productId: item.productId, // Asegurar que el tamaño pertenece a este producto
						},
						include: [
							{
								model: Size,
								as: 'size',
								attributes: ['name', 'volume'],
							},
						],
					});

					if (productSize && productSize.size) {
						unitPrice += Number(productSize.priceModifier);
						sizeName = productSize.size.name;
					}
				}

				let custPrice = 0;
				const custDetails = [];
				if (item.customizations?.length > 0) {
					for (const optId of item.customizations) {
						const opt = await CustomizationOption.findByPk(optId);
						if (opt) {
							custPrice += Number(opt.priceModifier);
							custDetails.push({
								id: opt.id,
								name: opt.name,
								price: Number(opt.priceModifier),
							});
						}
					}
				}

				const lineTotal = (unitPrice + custPrice) * item.quantity;
				totalOrder += lineTotal;

				orderItemsData.push({
					productId: product.id,
					productName: product.name,
					quantity: item.quantity,
					unitPrice,
					sizeId: item.sizeId,
					sizeName,
					totalPrice: lineTotal,
					customizations: custDetails,
				});
			}

			// --- LÓGICA DE ENVÍO PRIME (DELIVERY) ---
			// const baseShippingPrice = 10.00;
			// const shippingCost = userInstance?.isPrime ? 0 : baseShippingPrice;

			// --- LOGICA DE CUPON ---
			let discountAmount = 0;
			let appliedCoupon = null;

			if (couponCode) {
				appliedCoupon = await Coupon.findOne({
					where: { code: couponCode, isActive: true },
				});

				if (appliedCoupon) {
					// OBTENER TIEMPOS EN MILISEGUNDOS (UTC)
					const nowUtc = Date.now();

					// Creamos la fecha de expiración y la forzamos al final del día UTC
					const expirationDate = new Date(appliedCoupon.expirationDate);
					expirationDate.setUTCHours(23, 59, 59, 999);
					const expirationUtc = expirationDate.getTime();

					// VERIFICAR SI ESTÁ EXPIRADO O AGOTADO
					const isExpired = appliedCoupon.expirationDate && nowUtc > expirationUtc;
					const isAgotado = appliedCoupon.usageLimit !== null && appliedCoupon.usedCount >= appliedCoupon.usageLimit;

					if (isExpired || isAgotado) {
						await t.rollback();
						res.status(400).json({
							error: isAgotado ? 'Lo sentimos, este cupón acaba de agotarse.' : 'El cupón ha expirado.',
						});
						return;
					}

					// Si todo está OK, calculamos el descuento
					if (appliedCoupon.type === 'percentage') {
						discountAmount = totalOrder * (Number(appliedCoupon.value) / 100);
					} else {
						discountAmount = Number(appliedCoupon.value);
					}
				} else {
					// Si el usuario envió un código pero no existe o no está activo
					await t.rollback();
					res.status(400).json({ error: 'El cupón ingresado ya no es válido.' });
					return;
				}
			}

			// Cálculo del Total Final incluyendo envío
			// const subtotalWithDiscount = Math.max(0, totalOrder - discountAmount);
			// const finalTotal = subtotalWithDiscount + shippingCost;
			const finalTotal = Math.max(0, totalOrder - discountAmount);

			const existingOrder = await Order.findOne({
				where: {
					userId,
					total: finalTotal,
					status: 'pendiente',
					createdAt: {
						[Op.gte]: new Date(Date.now() - 5 * 60 * 1000), // Hace menos de 5 min
					},
				},
				order: [['createdAt', 'DESC']],
				transaction: t,
			});
			if (existingOrder) {
				// Si existe, cancelamos la transacción actual y devolvemos la orden vieja
				await t.rollback();
				console.log(colors.yellow(`[Idempotencia] Reutilizando orden #${existingOrder.orderNumber}`));

				return res.status(200).json({
					paymentIntentId: existingOrder.paymentIntentId, // O el stripeClientId
					orderNumber: existingOrder.orderNumber,
					isNewUser: false,
					tempPassword: null,
				});
			}

			// 3. CREAR ORDEN (PENDIENTE)
			const order = await Order.create(
				{
					userId,
					orderNumber: `INK-${Date.now()}`,
					status: 'pendiente',
					subtotal: totalOrder,
					discountAmount,
					couponCode: couponCode || null,
					total: finalTotal,
					notes: notes || null,
					deliveryAddress: customer.address,
					contactPhone: customer.phone,
					isPaid: false,
				},
				{ transaction: t },
			);
			await logActivity('NUEVA_ORDEN', `Se generó la orden #${order.orderNumber} por S/ ${order.total}`, userId);
			console.log('ORDEN CREADA EN MEMORIA:', order.toJSON());

			// 4. INSERTAR ITEMS DE LA ORDEN
			for (const item of orderItemsData) {
				const createdItem = await OrderItem.create(
					{
						orderId: order.id,
						productId: item.productId,
						productName: item.productName,
						quantity: item.quantity,
						unitPrice: item.unitPrice,
						subtotal: item.totalPrice,
						sizeId: item.sizeId,
						sizeName: item.sizeName,
					},
					{ transaction: t },
				);

				if (item.customizations.length > 0) {
					const custs = item.customizations.map((c) => ({
						orderItemId: createdItem.id,
						customizationOptionId: c.id,
						optionName: c.name,
						price: c.price,
					}));
					await OrderItemCustomization.bulkCreate(custs, { transaction: t });
				}
			}

			// 5. STRIPE PAYMENT INTENT
			let stripeCustomerId = userInstance?.stripeCustomerId;

			if (!stripeCustomerId) {
				// Si no tiene ID de Stripe, lo creamos ahora
				const customerStripe = await stripe.customers.create({
					email: userInstance?.email,
					name: userInstance?.name,
					metadata: { userId: userId.toString() },
				});
				stripeCustomerId = customerStripe.id;
				await userInstance?.update({ stripeCustomerId }, { transaction: t });
			}

			const paymentIntent = await stripe.paymentIntents.create({
				amount: Math.round(finalTotal * 100), // PEN en centavos
				currency: 'pen',
				customer: stripeCustomerId,
				metadata: {
					orderId: order.id.toString(),
					tempPassword: isNewUser ? tempPassword : '',
					notes: notes ? notes.substring(0, 500) : '',
					couponUsed: couponCode || 'none',
					totalOrder: finalTotal.toString(),
					isPrimeOrder: userInstance?.isPrime ? 'true' : 'false',
					karisToEarn: Math.floor(finalTotal * (userInstance?.isPrime ? 2 : 1)).toString(),
				},
			});

			await order.update({ paymentIntentId: paymentIntent.id }, { transaction: t });

			await t.commit();

			res.status(200).json({
				clientSecret: paymentIntent.client_secret,
				orderNumber: order.orderNumber,
				isNewUser,
				tempPassword: isNewUser ? tempPassword : null,
				isPrime: userInstance?.isPrime,
			});
		} catch (error: any) {
			await t.rollback();

			// Si es un error de validación de Sequelize (Unique, NotNull, etc.)
			if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
				res.status(400).json({
					errors: error.errors.map((err: any) => ({
						field: err.path,
						message: err.message,
					})),
				});
				return;
			}

			console.error('Error crítico:', error);
			res.status(500).json({ error: 'Hubo un error al procesar la orden' });
		}
	};

	// Llamar esto manualmente en el dashboard para reembolsar al cliente por falta de stock u otro motivo
	static refundOrder = async (req: Request, res: Response) => {
		const t = await sequelize.transaction();
		try {
			const { orderId } = req.params;
			const { reason } = req.body;

			const order = await Order.findByPk(orderId, {
				include: [{ model: OrderItem, as: 'items' }],
				transaction: t,
			});

			if (!order) throw new Error('Orden no encontrada');

			if (order.status === 'reembolsado') {
				return res.status(400).json({ error: 'Esta orden ya fue reembolsada' });
			}

			// DEVOLVER STOCK
			for (const item of order.items) {
				await Product.increment('stock', {
					by: item.quantity,
					where: { id: item.productId },
					transaction: t,
				});
			}

			// REVERSAR CUPÓN
			if (order.couponCode) {
				await Coupon.decrement('usedCount', {
					by: 1,
					where: { code: order.couponCode },
					transaction: t,
				});
			}

			// PROCESAR EN STRIPE (SOLO SI HUBO PAGO REAL)
			let refundId = 'no_stripe_refund';

			// Validamos que exista un ID de pago Y que el total sea mayor a 0
			if (order.paymentIntentId && Number(order.total) > 0 && order.isPaid) {
				try {
					const refund = await stripe.refunds.create({
						payment_intent: order.paymentIntentId,
						reason: 'requested_by_customer',
					});
					refundId = refund.id;
				} catch (stripeError: any) {
					// CASO 1: Stripe dice que el monto es 0 (porque ya se reembolsó antes)
					// CASO 2: Stripe dice explícitamente que ya fue reembolsado
					const alreadyRefunded = stripeError.message.includes('amount=0') || stripeError.code === 'charge_already_refunded';

					if (alreadyRefunded) {
						console.log(`Sincronizando Orden #${order.id}: Stripe ya había procesado el reembolso.`);
						refundId = 'sync_from_stripe';
						// No lanzamos error, permitimos que el flujo siga para actualizar la DB a reembolsado
					} else {
						// Si es otro error
						throw stripeError;
					}
				}
			}

			// ACTUALIZAR ESTADO FINAL EN DB
			await order.update(
				{
					status: 'reembolsado',
					isPaid: false,
				},
				{ transaction: t },
			);

			await logActivity('ORDEN_REEMBOLSADA', `Orden #${order.orderNumber} reembolsada. Motivo: ${reason}`, req.user?.id);

			await t.commit();
			res.status(200).json({
				message: 'Orden anulada e inventario restaurado correctamente',
				refundId,
			});
		} catch (error: any) {
			if (t) await t.rollback();
			console.error('REFUND_ERROR:', error);
			res.status(500).json({ error: error.message });
		}
	};

	// Listar todas las órdenes (Admin)
	static getAllOrdersAdmin = async (req: Request, res: Response) => {
		try {
			const page = parseInt(req.query.page as string) || 1;
			const limit = parseInt(req.query.limit as string) || 10;
			const offset = (page - 1) * limit;
			const { status } = req.query;

			const whereClause = status && status !== 'all' ? { status } : {};

			// 1. OBTENER ESTADÍSTICAS GLOBALES (Independientes de la paginación)
			// Usamos una consulta paralela para no ralentizar el proceso
			const statsPromise = Order.findAll({
				attributes: [
					[fn('COUNT', col('id')), 'totalOrders'],
					[fn('SUM', col('total')), 'netSales'],
					// Filtramos sumas específicas usando condicionales SQL
				],
				raw: true,
			});

			// Conteos específicos de estados
			const activeCountPromise = Order.count({ where: { status: 'pagado' } });
			const refundCountPromise = Order.count({ where: { status: 'reembolsado' } });

			// 2. OBTENER ÓRDENES PAGINADAS
			const { count, rows } = await Order.findAndCountAll({
				where: whereClause,
				include: [
					{ model: User, attributes: ['name', 'email', 'phone'] },
					{
						model: OrderItem,
						as: 'items',
						include: [
							{ model: Product, attributes: ['name', 'image'] },
							{
								model: OrderItemCustomization,
								as: 'customizations',
								attributes: ['id', 'optionName', 'price'],
							},
						],
					},
				],
				order: [['createdAt', 'DESC']],
				limit,
				offset,
				distinct: true,
			});

			const [globalStats, pagados, reembolsados] = await Promise.all([statsPromise, activeCountPromise, refundCountPromise]);

			// Calculamos ventas netas reales (solo de órdenes pagadas)
			const netSalesSum = await Order.sum('total', { where: { status: 'pagado' } });

			res.json({
				pagination: {
					totalItems: count,
					totalPages: Math.ceil(count / limit),
					currentPage: page,
				},
				stats: {
					totalOrders: count, // Total según el filtro actual
					globalTotal: await Order.count(), // Total absoluto histórico
					totalPaid: pagados,
					totalRefunds: reembolsados,
					netSales: netSalesSum || 0,
				},
				orders: rows,
			});
		} catch (error) {
			console.error(error);
			res.status(500).json({ error: 'Error al obtener órdenes' });
		}
	};

	// Reponer una orden que estaba en error_stock (Admin)
	static restockOrder = async (req: Request, res: Response) => {
		try {
			const { orderId } = req.params;
			const order = await Order.findByPk(orderId);

			if (!order) {
				return res.status(404).json({ error: 'Orden no encontrada' });
			}

			if (order.status !== 'error_stock') {
				return res.status(400).json({ error: 'Solo se pueden restockear órdenes con error de stock' });
			}

			// Actualizamos el estado para que la orden vuelva al flujo normal
			await order.update({ status: 'pagado' });

			await logActivity('ORDEN_RESTOCKEADA', `Orden #${order.orderNumber} re-activada manualmente`, req.user?.id);

			res.json({ message: 'Orden re-activada correctamente' });
		} catch (error) {
			res.status(500).json({ error: 'Error al procesar el restock' });
		}
	};
}
