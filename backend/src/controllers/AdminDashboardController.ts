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

		const fixedStartCurrent = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
		const fixedStartLast = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0);
		const fixedEndLast = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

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
			genSales,
			genSalesLast,
			genOrders,
			genOrdersLast,
			genUsers,
			genUsersLast,
			filteredTopProducts,
			salesHistory,
			categoriesData,
			customizationsData,
		] = await Promise.all([
			Order.sum('total', { where: { status: 'pagado', createdAt: { [Op.gte]: fixedStartCurrent } } }),
			Order.sum('total', { where: { status: 'pagado', createdAt: { [Op.between]: [fixedStartLast, fixedEndLast] } } }),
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

		// Devolvemos el objeto limpio
		return {
			filterInfo: { periodSelected: period, range: { start: startDate, end: endDate } },
			generalStatus: {
				sales: { value: genSales || 0, growth: calculateGrowth(genSales || 0, genSalesLast || 0) },
				orders: { value: genOrders, growth: calculateGrowth(genOrders, genOrdersLast) },
				customers: { value: genUsers, growth: calculateGrowth(genUsers, genUsersLast) },
				avgTicket: { value: genOrders > 0 ? parseFloat(((genSales || 0) / genOrders).toFixed(2)) : 0 },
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
	// KPIs y Gráficos
	static getDashboardStats = async (req: Request, res: Response) => {
		try {
			const stats = await AdminController.getInternalStats(req);
			res.json(stats);
		} catch (error) {
			console.error('Error Dashboard:', error);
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

	static getAISuggestions = async (req: Request, res: Response) => {
		try {
			// Vuscar una sugerencia guardada hoy
			const savedSuggestion = await AISuggestion.findOne({
				order: [['createdAt', 'DESC']],
			});

			// Verificar si es de hoy
			const isFresh =
				savedSuggestion && new Date().getTime() - new Date(savedSuggestion.createdAt).getTime() < 24 * 60 * 60 * 1000;

			if (isFresh) {
				res.json({ suggestions: savedSuggestion.content, createdAt: savedSuggestion.createdAt, source: 'cache' });
				return;
			}

			// Si no hay o es antigua, generamos una nueva
			const stats = await AdminController.getInternalStats(req);
			const suggestionsText = await generateBusinessSuggestions(stats);
			const parsedContent = JSON.parse(suggestionsText);

			// Guardar en la DB para la proxima vez
			const newSuggestion = await AISuggestion.create({
				content: parsedContent,
			});

			await logActivity(
				'IA_AUTO_GENERATED',
				'El sistema generó nuevas sugerencias estratégicas (Caché expirada)',
				req.user.id, // El ID del admin que entró y disparó la regeneración
			);

			res.json({ suggestions: parsedContent, createdAt: newSuggestion.createdAt, source: 'gemini' });
		} catch (error: any) {
			console.error('Error en IA:', error.message);
			res.status(500).json({ error: 'No se pudieron obtener sugerencias.' });
		}
	};

	static refreshAISuggestions = async (req: Request, res: Response) => {
		try {
			// Obtenemos los stats actuales
			const stats = await AdminController.getInternalStats(req);

			// Forzamos la llamada a Gemini
			const suggestionsText = await generateBusinessSuggestions(stats);
			const parsedContent = JSON.parse(suggestionsText);

			// Guardamos como una nueva entrada (para mantener el historial)
			const newSuggestion = await AISuggestion.create({
				content: parsedContent,
			});

			// Registrar que el admin pidió una actualización manual
			await logActivity('IA_REFRESH_MANUAL', 'El administrador actualizó manualmente las sugerencias de IA', req.user.id);

			res.json({
				message: 'Sugerencias actualizadas con éxito',
				suggestions: parsedContent,
				createdAt: newSuggestion.createdAt,
				source: 'gemini_forced',
			});
		} catch (error: any) {
			console.error('Error al refrescar IA:', error.message);
			res.status(500).json({ error: 'No se pudo refrescar la sugerencia en este momento.' });
		}
	};
}
