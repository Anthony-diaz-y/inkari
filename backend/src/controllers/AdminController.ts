import { Request, Response } from 'express';
import { Op, fn, col, literal } from 'sequelize';
import { Order, User, Product, OrderItem, OrderItemCustomization, Category, AISuggestion } from '../models';
import ActivityLog from '../models/admin/ActivityLog';
import PDFDocument from 'pdfkit';
import { logActivity } from '../utils/logger';
import { generateBusinessSuggestions } from '../services/AIService';

export default class AdminController {
	private static getInternalStats = async (req: Request) => {
		const { period = 'monthly', year, month } = req.query;
		const now = new Date();

		// RANGOS FIJOS (Mes actual vs Anterior)
		const fixedStartCurrent = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
		const fixedStartLast = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0);
		const fixedEndLast = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

		// RANGOS DINÁMICOS
		const targetYear = year ? parseInt(year as string) : now.getFullYear();
		const targetMonth = month ? parseInt(month as string) - 1 : now.getMonth();

		let startDate: Date;
		let endDate: Date;

		if (period === 'weekly') {
			startDate = new Date(now);
			startDate.setDate(now.getDate() - 7);
			startDate.setHours(0, 0, 0, 0);
			endDate = new Date(now);
			endDate.setHours(23, 59, 59, 999);
		} else if (period === 'yearly') {
			startDate = new Date(targetYear, 0, 1, 0, 0, 0, 0);
			endDate = new Date(targetYear, 11, 31, 23, 59, 59, 999);
		} else {
			startDate = new Date(targetYear, targetMonth, 1, 0, 0, 0, 0);
			endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);
		}

		const [
			genSalesGross,
			genSalesGrossLast,
			genSalesNet,
			genOrders,
			genOrdersLast,
			genUsers,
			genUsersLast,
			filteredTopProducts,
			salesHistory,
			categoriesData,
			customizationsData,
		] = await Promise.all([
			// Sumamos 'subtotal' para que cuadre con los productos
			Order.sum('subtotal', { where: { status: 'pagado', createdAt: { [Op.gte]: fixedStartCurrent } } }),
			Order.sum('subtotal', { where: { status: 'pagado', createdAt: { [Op.between]: [fixedStartLast, fixedEndLast] } } }),
			// Sumamos 'total' para saber cuánto entró realmente a caja
			Order.sum('total', { where: { status: 'pagado', createdAt: { [Op.gte]: fixedStartCurrent } } }),
			Order.count({ where: { status: 'pagado', createdAt: { [Op.gte]: fixedStartCurrent } } }),
			Order.count({ where: { status: 'pagado', createdAt: { [Op.between]: [fixedStartLast, fixedEndLast] } } }),
			User.count({ where: { role: 'cliente', createdAt: { [Op.gte]: fixedStartCurrent } } }),
			User.count({ where: { role: 'cliente', createdAt: { [Op.between]: [fixedStartLast, fixedEndLast] } } }),

			OrderItem.findAll({
				attributes: [
					'productName',
					[fn('SUM', col('OrderItem.quantity')), 'totalSold'],
					[fn('SUM', col('OrderItem.subtotal')), 'totalRevenue'],
				],
				include: [
					{
						model: Order,
						as: 'order',
						attributes: [],
						where: { status: 'pagado', createdAt: { [Op.between]: [startDate, endDate] } },
					},
				],
				group: ['productName', 'OrderItem.productName'],
				order: [[literal('"totalSold"'), 'DESC']],
				limit: 5,
			}),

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

			Category.findAll({
				attributes: [
					'name',
					[fn('SUM', col('products->orderItems.subtotal')), 'revenue'],
					[fn('SUM', col('products->orderItems.quantity')), 'itemsSold'],
				],
				include: [
					{
						model: Product,
						as: 'products',
						attributes: [],
						include: [
							{
								model: OrderItem,
								as: 'orderItems',
								attributes: [],
								include: [
									{
										model: Order,
										as: 'order',
										attributes: [],
										where: { status: 'pagado', createdAt: { [Op.between]: [startDate, endDate] } },
									},
								],
							},
						],
					},
				],
				group: ['Category.id', 'Category.name'],
				order: [[literal('revenue'), 'DESC']],
			}),

			OrderItemCustomization.findAll({
				attributes: [
					'optionName',
					[fn('COUNT', col('OrderItemCustomization.id')), 'timesOrdered'],
					[fn('SUM', col('OrderItemCustomization.price')), 'totalRevenue'],
				],
				include: [
					{
						model: OrderItem,
						attributes: [],
						include: [
							{
								model: Order,
								as: 'order',
								attributes: [],
								where: { status: 'pagado', createdAt: { [Op.between]: [startDate, endDate] } },
							},
						],
					},
				],
				group: ['optionName'],
				order: [[literal('"timesOrdered"'), 'DESC']],
				limit: 5,
			}),
		]);

		const calculateGrowth = (curr: number, last: number) => {
			if (!last || last === 0) return curr > 0 ? 100 : 0;
			return parseFloat((((curr - last) / last) * 100).toFixed(2));
		};

		return {
			filterInfo: { periodSelected: period, range: { start: startDate, end: endDate } },
			generalStatus: {
				sales: {
					value: genSalesGross || 0,
					growth: calculateGrowth(genSalesGross || 0, genSalesGrossLast || 0),
				},
				netRevenue: {
					value: genSalesNet || 0,
				},
				discounts: {
					value: parseFloat(((genSalesGross || 0) - (genSalesNet || 0)).toFixed(2)),
				},
				orders: { value: genOrders, growth: calculateGrowth(genOrders, genOrdersLast) },
				customers: { value: genUsers, growth: calculateGrowth(genUsers, genUsersLast) },
				avgTicket: { value: genOrders > 0 ? parseFloat(((genSalesGross || 0) / genOrders).toFixed(2)) : 0 },
			},
			categoryAnalysis: categoriesData.map((cat: any) => ({
				name: cat.name,
				revenue: parseFloat(cat.getDataValue('revenue')) || 0,
				itemsSold: parseInt(cat.getDataValue('itemsSold')) || 0,
			})),
			topCustomizations: customizationsData.map((cust: any) => ({
				name: cust.optionName,
				count: parseInt(cust.getDataValue('timesOrdered')),
				revenue: parseFloat(cust.getDataValue('totalRevenue')) || 0,
			})),
			topProducts: filteredTopProducts,
			salesHistory,
		};
	};

	static getDashboardStats = async (req: Request, res: Response) => {
		try {
			const stats = await AdminController.getInternalStats(req);
			res.json(stats);
		} catch (error) {
			console.error('Error Dashboard:', error);
			res.status(500).json({ error: 'Error al obtener estadísticas' });
		}
	};

	static getRecentActivity = async (req: Request, res: Response) => {
		try {
			const logs = await ActivityLog.findAll({
				limit: 15,
				order: [['createdAt', 'DESC']],
				include: [{ model: User, as: 'user', attributes: ['id', 'name', 'role'] }],
			});
			const formattedLogs = logs.map((log) => {
				const logJson = log.toJSON();
				return {
					...logJson,
					user: logJson.user || { id: 0, name: 'Inkari Bot', role: 'system' },
				};
			});

			res.json(formattedLogs);
		} catch (error) {
			res.status(500).json({ error: 'Error al obtener actividad' });
		}
	};

	static getAISuggestions = async (req: Request, res: Response) => {
		try {
			const savedSuggestion = await AISuggestion.findOne({ order: [['createdAt', 'DESC']] });
			const isFresh =
				savedSuggestion && new Date().getTime() - new Date(savedSuggestion.createdAt).getTime() < 24 * 60 * 60 * 1000;

			if (isFresh) {
				res.json({ suggestions: savedSuggestion.content, createdAt: savedSuggestion.createdAt, source: 'cache' });
				return;
			}

			const stats = await AdminController.getInternalStats(req);
			const suggestionsText = await generateBusinessSuggestions(stats);
			const cleanedJson = suggestionsText.replace(/```json|```/g, '').trim(); // Limpieza de Markdown
			const parsedContent = JSON.parse(cleanedJson);

			const newSuggestion = await AISuggestion.create({ content: parsedContent });
			await logActivity('IA_AUTO_GENERATED', 'Sugerencias estratégicas generadas automáticamente', req.user.id);

			res.json({ suggestions: parsedContent, createdAt: newSuggestion.createdAt, source: 'gemini' });
		} catch (error) {
			res.status(500).json({ error: 'Error en servicio de IA' });
		}
	};

	static refreshAISuggestions = async (req: Request, res: Response) => {
		try {
			const stats = await AdminController.getInternalStats(req);
			const suggestionsText = await generateBusinessSuggestions(stats);
			const cleanedJson = suggestionsText.replace(/```json|```/g, '').trim();
			const parsedContent = JSON.parse(cleanedJson);

			const newSuggestion = await AISuggestion.create({ content: parsedContent });

			const userId = req.user?.id || null;
			await logActivity('IA_REFRESH_MANUAL', 'Actualización manual de sugerencias de IA', userId);

			res.json({ suggestions: parsedContent, createdAt: newSuggestion.createdAt, source: 'gemini_forced' });
		} catch (error) {
			res.status(500).json({ error: 'Error al refrescar IA' });
		}
	};

	static getOrderById = async (req: Request, res: Response) => {
		try {
			const order = await Order.findByPk(req.params.id, {
				include: [
					{ model: User, as: 'user', attributes: ['name', 'email', 'phone'] },
					{
						model: OrderItem,
						as: 'items',
						include: [
							{ model: Product, attributes: ['name', 'image'] },
							{ model: OrderItemCustomization, as: 'customizations' },
						],
					},
				],
			});
			order ? res.json(order) : res.status(404).json({ error: 'Orden no encontrada' });
		} catch (error) {
			res.status(500).json({ error: 'Error interno' });
		}
	};

	static updateOrderStatus = async (req: Request, res: Response) => {
		try {
			const { status } = req.body;
			const validStatuses = ['pendiente', 'pagado', 'error_stock', 'preparando', 'en_camino', 'entregado', 'cancelado'];
			if (!validStatuses.includes(status)) {
				res.status(400).json({ error: 'Estado no válido' });
				return;
			}
			const order = await Order.findByPk(req.params.id);
			if (!order) {
				res.status(404).json({ error: 'Orden no encontrada' });
				return;
			}
			await order.update({ status });
			await logActivity('ORDEN_ACTUALIZADA', `Orden #${order.orderNumber} cambió a: ${status.toUpperCase()}`, req.user.id);
			res.json({ message: 'Orden actualizada', order });
		} catch (error) {
			res.status(500).json({ error: 'Error interno' });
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
			res.setHeader('Content-disposition', `attachment; filename=Reporte_Inkari_${Date.now()}.pdf`);
			res.setHeader('Content-type', 'application/pdf');

			doc
				.fontSize(20)
				.text('INKARI CAFETERÍA', { align: 'center' })
				.fontSize(10)
				.text('Reporte General de Ventas', { align: 'center' })
				.moveDown();
			doc.text(`Fecha: ${new Date().toLocaleDateString()}`).moveDown();

			const tableTop = 150;
			doc
				.fontSize(10)
				.font('Helvetica-Bold')
				.text('Fecha', 50, tableTop)
				.text('Orden #', 120, tableTop)
				.text('Cliente', 220, tableTop)
				.text('Total', 450, tableTop, { align: 'right' });
			doc
				.moveTo(50, tableTop + 15)
				.lineTo(550, tableTop + 15)
				.stroke();

			let i = 0;
			doc.font('Helvetica');
			orders.forEach((o) => {
				const y = tableTop + 25 + i * 20;
				doc
					.text(o.createdAt.toLocaleDateString(), 50, y)
					.text(o.orderNumber, 120, y)
					.text(o.user?.name || 'Invitado', 220, y)
					.text(`S/ ${Number(o.total).toFixed(2)}`, 450, y, { align: 'right' });
				i++;
			});

			const grandTotal = orders.reduce((sum, o) => sum + Number(o.total), 0);
			doc
				.moveTo(350, tableTop + 25 + i * 20 + 10)
				.lineTo(550, tableTop + 25 + i * 20 + 10)
				.stroke();
			doc
				.fontSize(12)
				.font('Helvetica-Bold')
				.text(`TOTAL: S/ ${grandTotal.toFixed(2)}`, 350, tableTop + 25 + i * 20 + 20, { align: 'right' });

			doc.pipe(res);
			doc.end();
		} catch (error) {
			res.status(500).json({ error: 'Error PDF' });
		}
	};
}
