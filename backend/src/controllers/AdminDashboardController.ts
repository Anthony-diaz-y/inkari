import { Request, Response } from 'express';
import { Op, fn, col, literal } from 'sequelize';
import { Order, User, Product, OrderItem, OrderItemCustomization, Category } from '../models';
import ActivityLog from '../models/admin/ActivityLog';
import PDFDocument from 'pdfkit';
import { logActivity } from '../utils/logger';

export default class AdminController {
	// KPIs y Gráficos
	static getDashboardStats = async (req: Request, res: Response) => {
		try {
			const { period = 'monthly', year, month } = req.query;
			const now = new Date();

			// --- 1. FECHAS FIJAS (KPIs GENERALES) ---
			// Siempre comparan el mes actual vs el anterior, sin importar el filtro
			const fixedStartCurrent = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
			const fixedStartLast = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0);
			const fixedEndLast = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

			// --- 2. FECHAS DINÁMICAS (PARA FILTROS Y GRÁFICOS) ---
			const targetYear = year ? parseInt(year as string) : now.getFullYear();
			const targetMonth = month ? parseInt(month as string) - 1 : now.getMonth();

			let startDate: Date;
			let endDate: Date;

			if (period === 'weekly') {
				// 7 días atrás a las 00:00:00
				startDate = new Date(now);
				startDate.setDate(now.getDate() - 7);
				startDate.setHours(0, 0, 0, 0); // Inicio del día

				// Hoy a las 23:59:59
				endDate = new Date(now);
				endDate.setHours(23, 59, 59, 999); // Fin del día
			} else if (period === 'yearly') {
				startDate = new Date(targetYear, 0, 1, 0, 0, 0, 0); // 1 de Enero 00:00
				endDate = new Date(targetYear, 11, 31, 23, 59, 59, 999); // 31 de Dic 23:59
			} else {
				// Mensual: Del día 1 al último día del mes
				startDate = new Date(targetYear, targetMonth, 1, 0, 0, 0, 0);
				endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999); // El día "0" del mes siguiente es el último del actual
			}

			// --- 3. PROMISE ALL ---
			const [
				genSales,
				genSalesLast,
				genOrders,
				genOrdersLast,
				genUsers,
				genUsersLast, // Fijos
				filteredTopProducts, // Dinámico
				salesHistory, // Dinámico
				categoriesData,
				customizationsData,
			] = await Promise.all([
				// KPIs FIJOS (Ventas, Pedidos, Usuarios del Mes Actual)
				Order.sum('total', { where: { status: 'pagado', createdAt: { [Op.gte]: fixedStartCurrent } } }),
				Order.sum('total', { where: { status: 'pagado', createdAt: { [Op.between]: [fixedStartLast, fixedEndLast] } } }),
				Order.count({ where: { status: 'pagado', createdAt: { [Op.gte]: fixedStartCurrent } } }),
				Order.count({ where: { status: 'pagado', createdAt: { [Op.between]: [fixedStartLast, fixedEndLast] } } }),
				User.count({ where: { role: 'cliente', createdAt: { [Op.gte]: fixedStartCurrent } } }),
				User.count({ where: { role: 'cliente', createdAt: { [Op.between]: [fixedStartLast, fixedEndLast] } } }),

				// TOP PRODUCTOS (DINÁMICO SEGÚN FILTRO)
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

				// GRÁFICO (Últimos 6 meses)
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

				// Rendimiento por Categoría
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
									attributes: [], // Asegúrate que el alias sea 'orderItems'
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

				// Top Personalizaciones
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

			// --- 4. CÁLCULOS Y RESPUESTA ---
			const calculateGrowth = (curr: number, last: number) => {
				if (!last || last === 0) return curr > 0 ? 100 : 0;
				return parseFloat((((curr - last) / last) * 100).toFixed(2));
			};

			res.json({
				filterInfo: {
					periodSelected: period,
					daysCount: Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)),
					range: { start: startDate, end: endDate },
				},
				// Estos KPIs son SIEMPRE del mes actual vs anterior (General)
				generalStatus: {
					sales: { value: genSales || 0, growth: calculateGrowth(genSales || 0, genSalesLast || 0) },
					orders: { value: genOrders, growth: calculateGrowth(genOrders, genOrdersLast) },
					customers: { value: genUsers, growth: calculateGrowth(genUsers, genUsersLast) },
					avgTicket: {
						value: genOrders > 0 ? parseFloat(((genSales || 0) / genOrders).toFixed(2)) : 0,
						growth: calculateGrowth(
							genOrders > 0 ? (genSales || 0) / genOrders : 0,
							genOrdersLast > 0 ? (genSalesLast || 0) / genOrdersLast : 0,
						),
					},
				},
				categoryAnalysis: categoriesData.map((cat) => ({
					name: cat.name,
					revenue: parseFloat(cat.getDataValue('revenue')) || 0,
					itemsSold: parseInt(cat.getDataValue('itemsSold')) || 0,
				})),

				topCustomizations: customizationsData.map((cust) => ({
					name: cust.optionName,
					count: parseInt(cust.getDataValue('timesOrdered')),
					revenue: parseFloat(cust.getDataValue('totalRevenue')) || 0,
				})),
				topProducts: filteredTopProducts,
				salesHistory,
			});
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
}
