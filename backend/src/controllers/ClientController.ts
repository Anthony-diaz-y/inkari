import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { User, Order, OrderItem, Product, OrderItemCustomization } from '../models';
import PDFDocument from 'pdfkit';

export class ClientController {
	// 1. OBTENER PERFIL (GET)
	static getProfile = async (req: Request, res: Response) => {
		// req.user ya viene del middleware authenticate
		const { id } = req.user;

		try {
			const user = await User.findByPk(id, {
				attributes: ['name', 'email', 'dni', 'phone', 'address'], // Solo lo que quieres mostrar
			});

			if (!user) {
				res.status(404).json({ error: 'Usuario no encontrado' });
				return;
			}

			res.json(user);
		} catch (error) {
			console.error(error);
			res.status(500).json({ error: 'Hubo un error al obtener el perfil' });
		}
	};

	// 2. ACTUALIZAR PERFIL (PUT) - DNI y Celular
	static updateProfile = async (req: Request, res: Response) => {
		const { id } = req.user;
		const { dni, phone, address } = req.body;

		try {
			const user = await User.findByPk(id);

			if (!user) {
				res.status(404).json({ error: 'Usuario no encontrado' });
				return;
			}

			// Validación: Si cambia el DNI, verificar que no esté ocupado por otro
			if (dni && dni !== user.dni) {
				const existsDni = await User.findOne({ where: { dni } });
				if (existsDni) {
					res.status(409).json({ error: 'Ese DNI ya está registrado por otro usuario' });
					return;
				}
			}

			// Validación: Si cambia el Teléfono, verificar duplicados
			if (phone && phone !== user.phone) {
				const existsPhone = await User.findOne({ where: { phone } });
				if (existsPhone) {
					res.status(409).json({ error: 'Ese teléfono ya está registrado' });
					return;
				}
			}

			// Actualizamos campos permitidos (Email NO se toca)
			user.dni = dni || user.dni;
			user.phone = phone || user.phone;
			user.address = address || user.address; // Ya que estamos, dejamos actualizar dirección

			await user.save();

			res.json({ message: 'Perfil actualizado correctamente' });
		} catch (error) {
			console.error(error);
			res.status(500).json({ error: 'Hubo un error al actualizar el perfil' });
		}
	};

	// 3. HISTORIAL DE COMPRAS (GET) - Último mes
	static getPurchaseHistory = async (req: Request, res: Response) => {
		const { id } = req.user;

		// Opcional: Recibir límite por query, por defecto traemos los últimos 20 pedidos
		const limit = parseInt(req.query.limit as string) || 20;

		try {
			const orders = await Order.findAll({
				where: { userId: id },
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
				limit,
				order: [['createdAt', 'DESC']],
			});

			// Transformación útil para el frontend
			const ordersWithCount = orders.map((order) => ({
				...order.toJSON(),
				itemsCount: order.items.reduce((acc, item) => acc + item.quantity, 0),
			}));

			res.json(ordersWithCount);
		} catch (error) {
			console.error('ERROR_PURCHASE_HISTORY:', error);
			res.status(500).json({ error: 'Hubo un error al obtener el historial' });
		}
	};

	// 4. GENERAR RECIBO EN PDF DE UN PEDIDO (GET)
	static generateReceipt = async (req: Request, res: Response) => {
		try {
			const { orderId } = req.params;
			const order = await Order.findByPk(orderId, {
				include: [
					{ model: User, attributes: ['name', 'email'] },
					{
						model: OrderItem,
						as: 'items',
						include: [{ model: OrderItemCustomization, as: 'customizations' }],
					},
				],
			});

			if (!order) return res.status(404).json({ error: 'Orden no encontrada' });

			// Tamaño tipo ticket
			const doc = new PDFDocument({ size: [226.77, 600], margins: { top: 20, left: 20, right: 20, bottom: 20 } });

			// Headers para descarga
			res.setHeader('Content-Type', 'application/pdf');
			res.setHeader('Content-Disposition', `attachment; filename=recibo-${order.orderNumber}.pdf`);
			doc.pipe(res);

			// Encabezado
			doc.fontSize(16).font('Helvetica-Bold').text('INKARI COFFEE', { align: 'center' });
			doc.fontSize(8).font('Helvetica').text('RUC: 20608844221', { align: 'center' });
			doc.text('Av. Pedro de Osma 102, Barranco', { align: 'center' });
			doc.moveDown();

			doc.text('----------------------------------------------', { align: 'center' });
			doc.fontSize(10).font('Helvetica-Bold').text(`TICKET: ${order.orderNumber}`, { align: 'center' });
			doc
				.fontSize(8)
				.font('Helvetica')
				.text(`FECHA: ${new Date(order.createdAt).toLocaleString()}`, { align: 'center' });
			doc.text('----------------------------------------------', { align: 'center' });
			doc.moveDown();

			// Items
			order.items.forEach((item: any) => {
				doc.font('Helvetica-Bold').text(`${item.quantity} x ${item.productName.toUpperCase()}`, { continued: true });
				doc.font('Helvetica').text(`   S/ ${Number(item.subtotal).toFixed(2)}`, { align: 'right' });

				doc.fontSize(7).text(`   Tam: ${item.sizeName}`);
				item.customizations.forEach((c: any) => {
					doc.text(`   + ${c.optionName} (S/ ${Number(c.price).toFixed(2)})`);
				});
				doc.moveDown(0.5);
			});

			doc.fontSize(8).text('----------------------------------------------', { align: 'center' });

			// Totales
			doc.fontSize(9).text(`SUBTOTAL:`, { continued: true });
			doc.text(`S/ ${Number(order.subtotal).toFixed(2)}`, { align: 'right' });

			if (Number(order.discountAmount) > 0) {
				doc.text(`DESC (${order.couponCode}):`, { continued: true });
				doc.text(`- S/ ${Number(order.discountAmount).toFixed(2)}`, { align: 'right' });
			}

			doc.fontSize(11).font('Helvetica-Bold').text(`TOTAL:`, { continued: true });
			doc.text(`S/ ${Number(order.total).toFixed(2)}`, { align: 'right' });

			doc.moveDown();
			doc.fontSize(8).font('Helvetica').text('Gracias por elegir la esencia de Inkari', { align: 'center', oblique: true });
			doc.text('¡Vuelve pronto!', { align: 'center' });

			doc.end();
		} catch (error) {
			res.status(500).send('Error generando recibo');
		}
	};
}
