import { Request, Response } from 'express';
import sequelize from '../config/db';
import { User, Order, OrderItem, Product, ProductSize, CustomizationOption, OrderItemCustomization } from '../models';
import { hashPassword } from '../utils/auth';
import Stripe from 'stripe';
import { logActivity } from '../utils/logger';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export class OrderController {
	static createPaymentIntent = async (req: Request, res: Response) => {
		const t = await sequelize.transaction();
		try {
			const { customer, items } = req.body; // items: [{ productId, sizeId, quantity, customizations: [] }]

			let userId = null;
			let isNewUser = false;
			let tempPassword = '';

			// 1. GESTIÓN DE USUARIO (Invitado vs Logueado)
			if (req.user) {
				userId = req.user.id;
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

				if (item.sizeId) {
					const size = await ProductSize.findByPk(item.sizeId);
					if (size) {
						unitPrice += Number(size.priceModifier);
						sizeName = size.name;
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

			// 3. CREAR ORDEN (PENDIENTE)
			const order = await Order.create(
				{
					userId,
					orderNumber: `INK-${Date.now()}`,
					status: 'pendiente',
					subtotal: totalOrder,
					total: totalOrder,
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
			const paymentIntent = await stripe.paymentIntents.create({
				amount: Math.round(totalOrder * 100), // PEN en centavos
				currency: 'pen',
				metadata: { orderId: order.id.toString(), tempPassword: isNewUser ? tempPassword : '' },
			});

			await order.update({ paymentIntentId: paymentIntent.id }, { transaction: t });

			await t.commit();

			res.status(200).json({
				clientSecret: paymentIntent.client_secret,
				orderNumber: order.orderNumber,
				isNewUser,
				tempPassword: isNewUser ? tempPassword : null,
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

	static createOrder = async (req: Request, res: Response) => {
		// Iniciamos la transacción
		const t = await sequelize.transaction();

		try {
			const {
				customer, // { name, email, phone, address }
				items, // [{ productId, sizeId, quantity, customizations: [...] }]
				payment, // { paymentIntentId, method }
			} = req.body;

			let userId = null;
			let isNewUser = false;
			let tempPassword = '';

			// -----------------------------------------------------
			// 1. GESTIÓN DE USUARIO (Invitado vs Logueado)
			// -----------------------------------------------------

			if (req.user) {
				// A. Usuario ya logueado
				userId = req.user.id;
			} else {
				// B. Usuario Invitado
				const existingUser = await User.findOne({ where: { email: customer.email } });

				if (existingUser) {
					await t.rollback();
					return res.status(409).json({
						error: 'Ya existe una cuenta con este correo. Por favor inicia sesión.',
					});
				}

				// Crear Usuario "Express"
				tempPassword = `Inkari${Math.floor(1000 + Math.random() * 9000)}!`;
				const hashedPassword = await hashPassword(tempPassword);

				const newUser = await User.create(
					{
						name: customer.name,
						email: customer.email,
						phone: customer.phone,
						password: hashedPassword,
						role: 'cliente',
						status: 'active',
						confirmed: true,
						address: customer.address,
					},
					{ transaction: t },
				);

				userId = newUser.id;
				isNewUser = true;
			}

			// -----------------------------------------------------
			// 2. CALCULAR TOTALES
			// -----------------------------------------------------
			let subtotalOrder = 0;
			const orderItemsToCreate = [];

			for (const item of items) {
				const product = await Product.findByPk(item.productId);
				if (!product) throw new Error(`Producto ID ${item.productId} no encontrado`);

				let unitPrice = Number(product.basePrice);
				let sizeName = 'Estándar';
				let sizePrice = 0;

				// Tamaño
				if (item.sizeId) {
					const size = await ProductSize.findByPk(item.sizeId);
					if (size) {
						sizePrice = Number(size.priceModifier);
						unitPrice += sizePrice;
						sizeName = size.name;
					}
				}

				// Personalizaciones
				let customizationsPrice = 0;
				const customizationsData = [];

				if (item.customizations && Array.isArray(item.customizations)) {
					for (const optionId of item.customizations) {
						const option = await CustomizationOption.findByPk(optionId, { include: ['category'] });

						if (option) {
							const cPrice = Number(option.priceModifier);
							customizationsPrice += cPrice;

							customizationsData.push({
								customizationOptionId: option.id,
								price: cPrice,
								optionName: option.name,
								categoryName: option.category?.name || 'Personalización',
							});
						}
					}
				}

				const singleItemTotal = unitPrice + customizationsPrice;
				const lineTotal = singleItemTotal * item.quantity;

				subtotalOrder += lineTotal;

				orderItemsToCreate.push({
					productId: product.id,
					sizeId: item.sizeId || null,
					quantity: item.quantity,
					unitPrice: unitPrice,
					sizePrice: sizePrice,
					customizationsPrice: customizationsPrice,
					totalPrice: lineTotal,
					productName: product.name,
					sizeName: sizeName,
					_tempCustomizations: customizationsData,
				});
			}

			// -----------------------------------------------------
			// 3. CREAR LA ORDEN
			// -----------------------------------------------------
			const order = await Order.create(
				{
					userId: userId,
					orderNumber: `ORD-${Date.now()}`,
					status: 'pagado',
					subtotal: subtotalOrder,
					total: subtotalOrder,
					deliveryAddress: customer.address,
					contactPhone: customer.phone,
					paymentIntentId: payment.paymentIntentId || 'cash_test',
					isPaid: true,
					paidAt: new Date(),
				},
				{ transaction: t },
			);

			// -----------------------------------------------------
			// 4. INSERTAR DETALLES
			// -----------------------------------------------------
			for (const itemData of orderItemsToCreate) {
				const createdItem = await OrderItem.create(
					{
						orderId: order.id,
						productId: itemData.productId,
						sizeId: itemData.sizeId,
						quantity: itemData.quantity,
						unitPrice: itemData.unitPrice,
						sizePrice: itemData.sizePrice,
						customizationsPrice: itemData.customizationsPrice,
						totalPrice: itemData.totalPrice,
						productName: itemData.productName,
						sizeName: itemData.sizeName,
					},
					{ transaction: t },
				);

				if (itemData._tempCustomizations.length > 0) {
					const custs = itemData._tempCustomizations.map((c: any) => ({
						orderItemId: createdItem.id,
						customizationOptionId: c.customizationOptionId,
						price: c.price,
						optionName: c.optionName,
						categoryName: c.categoryName,
					}));

					await OrderItemCustomization.bulkCreate(custs, { transaction: t });
				}
			}

			await t.commit();

			// -----------------------------------------------------
			// 5. RESPUESTA
			// -----------------------------------------------------
			res.status(201).json({
				message: 'Orden creada exitosamente',
				orderId: order.id,
				orderNumber: order.orderNumber,
				isNewUser,
				tempPassword: isNewUser ? tempPassword : null,
			});
		} catch (error) {
			await t.rollback();
			console.error('Error creando orden:', error);
			res.status(500).json({ error: 'Hubo un error al procesar la orden' });
		}
	};
	// Llamar esto manualmente en el dashboard para reembolsar al cliente por falta de stock u otro motivo
	static refundOrder = async (req: Request, res: Response) => {
		try {
			const { orderId } = req.params;
			const order = await Order.findByPk(orderId);

			if (!order || !order.paymentIntentId) {
				res.status(404).json({ error: 'Orden o ID de pago no encontrado' });
				return;
			}

			// Llamada a Stripe para devolver el dinero
			const refund = await stripe.refunds.create({
				payment_intent: order.paymentIntentId,
			});

			// Actualizamos la orden
			await order.update({ status: 'cancelado' });

			res.status(200).json({ message: 'Reembolso procesado', refundId: refund.id });
		} catch (error: any) {
			res.status(500).json({ error: 'Error al procesar reembolso: ' + error.message });
		}
	};
}
