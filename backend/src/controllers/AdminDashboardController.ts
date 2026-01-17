import { Request, Response } from 'express';
import { Op, fn, col, literal } from 'sequelize';
import { Order, User, Product, OrderItem, OrderItemCustomization } from '../models';
import ActivityLog from '../models/admin/ActivityLog';
import PDFDocument from 'pdfkit';
import { logActivity } from '../utils/logger';

export default class AdminController {
	// KPIs y Gráficos
	static getDashboardStats = async (req: Request, res: Response) => {
		try {
			const now = new Date();
			const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
			const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
			const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

			const [
				currentMonthSales,
				lastMonthSales,
				currentMonthOrders,
				lastMonthOrders,
				currentMonthUsers,
				lastMonthUsers,
				topProducts,
				salesHistory,
			] = await Promise.all([
				// Ventas (Actual vs Anterior)
				Order.sum('total', { where: { status: 'pagado', createdAt: { [Op.gte]: startOfCurrentMonth } } }),
				Order.sum('total', { where: { status: 'pagado', createdAt: { [Op.between]: [startOfLastMonth, endOfLastMonth] } } }),

				//Pedidos (Actual vs Anterior)
				Order.count({ where: { status: 'pagado', createdAt: { [Op.gte]: startOfCurrentMonth } } }),
				Order.count({ where: { status: 'pagado', createdAt: { [Op.between]: [startOfLastMonth, endOfLastMonth] } } }),

				//Clientes Nuevos (Actual vs Anterior)
				User.count({ where: { role: 'cliente', createdAt: { [Op.gte]: startOfCurrentMonth } } }),
				User.count({ where: { role: 'cliente', createdAt: { [Op.between]: [startOfLastMonth, endOfLastMonth] } } }),

				//Top 5 Productos
				OrderItem.findAll({
					attributes: ['productName', [fn('SUM', col('quantity')), 'totalSold'], [fn('SUM', col('subtotal')), 'totalRevenue']],
					group: ['productName'],
					order: [[literal('"totalSold"'), 'DESC']],
					limit: 5,
				}),

				// Historial para Gráfico (Últimos 6 meses)
				Order.findAll({
					attributes: [
						[fn('date_trunc', 'month', col('createdAt')), 'month'],
						[fn('SUM', col('total')), 'sales'],
					],
					where: { status: 'pagado' },
					group: ['month'],
					order: [[literal('month'), 'ASC']],
					limit: 6,
				}),
			]);

			// Función para calcular crecimiento
			const calculateGrowth = (current: number, last: number) => {
				if (!last || last === 0) return current > 0 ? 100 : 0;
				return parseFloat((((current - last) / last) * 100).toFixed(2));
			};

			// Formatear Top Products con Ranking
			const rankedProducts = topProducts.map((item: any, index: number) => ({
				...item.get({ plain: true }),
				rank: index + 1,
				isTopOne: index === 0,
			}));

			// Ticket Promedio (Ventas / Pedidos)
			const avgTicket = currentMonthOrders > 0 ? (currentMonthSales || 0) / currentMonthOrders : 0;
			const lastAvgTicket = lastMonthOrders > 0 ? (lastMonthSales || 0) / lastMonthOrders : 0;

			res.json({
				kpis: {
					sales: {
						value: currentMonthSales || 0,
						growth: calculateGrowth(currentMonthSales || 0, lastMonthSales || 0),
					},
					orders: {
						value: currentMonthOrders,
						growth: calculateGrowth(currentMonthOrders, lastMonthOrders),
					},
					customers: {
						value: currentMonthUsers,
						growth: calculateGrowth(currentMonthUsers, lastMonthUsers),
					},
					averageTicket: {
						value: parseFloat(avgTicket.toFixed(2)),
						growth: calculateGrowth(avgTicket, lastAvgTicket),
						label: 'Gasto promedio por pedido',
						description: 'Es el monto medio que gasta un cliente en cada compra.',
					},
				},
				topProducts: rankedProducts,
				salesHistory,
			});
		} catch (error) {
			console.error('Error Dashboard Stats:', error);
			res.status(500).json({ error: 'Error al obtener estadísticas' });
		}
	};

	// Actividad Reciente
	static getRecentActivity = async (req: Request, res: Response) => {
		try {
			const logs = await ActivityLog.findAll({
				limit: 15,
				order: [['createdAt', 'DESC']],
				include: [
					{
						model: User,
						as: 'user',
						attributes: ['id', 'name', 'role'],
					},
				],
			});

			res.json(logs);
		} catch (error) {
			console.error('Error Recent Activity:', error);
			res.status(500).json({ error: 'Error al obtener el historial de actividad' });
		}
	};

	static exportOrdersPDF = async (req: Request, res: Response) => {
		try {
			const orders = await Order.findAll({
				where: { status: 'pagado' },
				include: [{ model: User, as: 'user', attributes: ['name'] }],
				order: [['createdAt', 'DESC']],
			});

			const doc = new PDFDocument({ margin: 50 });
			const filename = `Reporte_Inkari_${Date.now()}.pdf`;

			res.setHeader('Content-disposition', `attachment; filename=${filename}`);
			res.setHeader('Content-type', 'application/pdf');

			// Header del PDF
			doc.fontSize(20).text('INKARI CAFETERÍA', { align: 'center' });
			doc.fontSize(10).text('Reporte General de Ventas', { align: 'center' });
			doc.moveDown();
			doc.text(`Fecha de generación: ${new Date().toLocaleDateString()}`);
			doc.moveDown();

			// Tabla manual (Encabezados)
			const tableTop = 150;
			doc.fontSize(10).font('Helvetica-Bold');
			doc.text('Fecha', 50, tableTop);
			doc.text('Orden #', 120, tableTop);
			doc.text('Cliente', 220, tableTop);
			doc.text('Total', 450, tableTop, { align: 'right' });

			doc
				.moveTo(50, tableTop + 15)
				.lineTo(550, tableTop + 15)
				.stroke();

			// Contenido de la tabla
			let i = 0;
			doc.font('Helvetica');
			orders.forEach((order) => {
				const y = tableTop + 25 + i * 20;
				doc.text(order.createdAt.toLocaleDateString(), 50, y);
				doc.text(order.orderNumber, 120, y);
				doc.text(order.user?.name || 'Invitado', 220, y);

				const totalAmount = Number(order.total);
				doc.text(`S/ ${totalAmount.toFixed(2)}`, 450, y, { align: 'right' });
				i++;
			});

			// Total final
			const finalY = tableTop + 25 + i * 20 + 20;
			const grandTotal = orders.reduce((sum, order) => sum + Number(order.total), 0);
			doc.moveTo(350, finalY).lineTo(550, finalY).stroke();
			doc
				.fontSize(12)
				.font('Helvetica-Bold')
				.text(`TOTAL VENTAS: S/ ${grandTotal.toFixed(2)}`, 350, finalY + 10, { align: 'right' });

			doc.pipe(res);
			doc.end();
		} catch (error) {
			console.error('Error PDF:', error);
			res.status(500).json({ error: 'Error al generar el PDF' });
		}
	};

	static getOrderById = async (req: Request, res: Response) => {
		try {
			const { id } = req.params;

			const order = await Order.findByPk(id, {
				include: [
					{
						model: User,
						as: 'user',
						attributes: ['name', 'email', 'phone'],
					},
					{
						model: OrderItem,
						as: 'items',
						include: [
							{
								model: Product,
								attributes: ['name', 'image'],
							},
							{
								model: OrderItemCustomization,
								as: 'customizations',
								attributes: ['id', 'price', 'optionName'],
							},
						],
					},
				],
			});

			if (!order) {
				res.status(404).json({ error: 'La orden no existe' });
				return;
			}

			res.json(order);
		} catch (error) {
			console.error('Error al obtener detalle de orden:', error);
			res.status(500).json({ error: 'Error interno del servidor' });
		}
	};

	static updateOrderStatus = async (req: Request, res: Response) => {
		try {
			const { id } = req.params;
			const { status } = req.body;

			// Validar que el estado enviado sea uno permitido
			const validStatuses = ['pendiente', 'pagado', 'error_stock', 'preparando', 'en_camino', 'entregado', 'cancelado'];
			if (!validStatuses.includes(status)) {
				res.status(400).json({ error: 'Estado de orden no válido' });
				return;
			}

			const order = await Order.findByPk(id);
			if (!order) {
				res.status(404).json({ error: 'Orden no encontrada' });
				return;
			}

			await order.update({ status });

			// Registrar la actividad para que salga en el historial del Dashboard
			await logActivity(
				'ORDEN_ACTUALIZADA',
				`La orden #${order.orderNumber} cambió su estado a: ${status.toUpperCase()}`,
				req.user.id,
			);

			res.json({ message: `Orden actualizada a ${status}`, order });
		} catch (error) {
			console.error('Error al actualizar estado:', error);
			res.status(500).json({ error: 'Error interno del servidor' });
		}
	};
}
