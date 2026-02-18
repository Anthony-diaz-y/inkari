import path from 'path';
import { Request, Response } from 'express';
import { Op, fn, col, literal } from 'sequelize';
import {
	Order,
	User,
	Product,
	OrderItem,
	OrderItemCustomization,
	Category,
	AISuggestion,
	SalesReport,
	ProductsReport,
} from '../models';
import ActivityLog from '../models/admin/ActivityLog';
import PDFDocument from 'pdfkit';
import { logActivity } from '../utils/logger';
import { generateBusinessSuggestions } from '../services/AIService';
import sequelize from '../config/db';
import { reportCache } from '../utils/cache';

export default class AdminController {
	private static getInternalStats = async (req: Request) => {
		const { period = 'general', year, month } = req.query;
		const now = new Date();

		const targetYear = year ? parseInt(year as string) : now.getFullYear();
		const targetMonth = month ? parseInt(month as string) - 1 : now.getMonth();

		let startDate: Date;
		let endDate: Date;
		let lastPeriodStart: Date;
		let lastPeriodEnd: Date;

		// --- CÁLCULO DE RANGOS DINÁMICOS CON UTC ---
		if (period === 'weekly') {
			// Usamos la fecha actual local
			const localNow = new Date();

			// Definimos el final del día de HOY (pero en tiempo local del servidor)
			endDate = new Date(localNow);
			endDate.setHours(23, 59, 59, 999);

			// El inicio es hace 6 días (para completar 7 días incluyendo hoy)
			startDate = new Date(endDate);
			startDate.setDate(startDate.getDate() - 6);
			startDate.setHours(0, 0, 0, 0);

			// El periodo anterior para el growth
			lastPeriodStart = new Date(startDate);
			lastPeriodStart.setDate(lastPeriodStart.getDate() - 7);
			lastPeriodEnd = new Date(startDate);
			lastPeriodEnd.setMilliseconds(-1);
		} else if (period === 'yearly') {
			// Año actual
			startDate = new Date(Date.UTC(targetYear, 0, 1, 0, 0, 0, 0));
			endDate = new Date(Date.UTC(targetYear, 11, 31, 23, 59, 59, 999));

			// Año anterior
			lastPeriodStart = new Date(Date.UTC(targetYear - 1, 0, 1, 0, 0, 0, 0));
			lastPeriodEnd = new Date(Date.UTC(targetYear - 1, 11, 31, 23, 59, 59, 999));
		} else if (period === 'monthly') {
			// Mes actual: 1ero del mes a las 00:00:00 UTC
			startDate = new Date(Date.UTC(targetYear, targetMonth, 1, 0, 0, 0, 0));
			// Último día del mes: Día 0 del mes siguiente a las 23:59:59 UTC
			endDate = new Date(Date.UTC(targetYear, targetMonth + 1, 0, 23, 59, 59, 999));

			// Mes anterior
			lastPeriodStart = new Date(Date.UTC(targetYear, targetMonth - 1, 1, 0, 0, 0, 0));
			lastPeriodEnd = new Date(Date.UTC(targetYear, targetMonth, 0, 23, 59, 59, 999));
		} else {
			// CASO: 'general'
			// No definimos fechas para que el filtro de Op.between no aplique o traiga todo
			startDate = new Date(0); // Desde el inicio de los tiempos (1970)
			endDate = new Date();
			endDate.setHours(23, 59, 59, 999);

			// Para el growth en 'general'
			lastPeriodStart = new Date(0);
			lastPeriodEnd = new Date(0);
		}

		const dateFilter = { [Op.between]: [startDate, endDate] };

		const [
			genSalesGross,
			genSalesGrossLast,
			genSalesNet,
			genOrders,
			genOrdersLast,
			genUsers,
			genUsersLast,
			filteredTopProducts,
			dbSalesHistory,
			dbDailyHistory,
			categoriesData,
			customizationsData,
		] = await Promise.all([
			// VALORES GENERALES
			Order.sum('subtotal', { where: { status: 'pagado', createdAt: dateFilter } }),
			Order.sum('subtotal', { where: { status: 'pagado', createdAt: { [Op.between]: [lastPeriodStart, lastPeriodEnd] } } }),
			Order.sum('total', { where: { status: 'pagado', createdAt: dateFilter } }),
			Order.count({ where: { status: 'pagado', createdAt: dateFilter } }),
			Order.count({ where: { status: 'pagado', createdAt: { [Op.between]: [lastPeriodStart, lastPeriodEnd] } } }),
			User.count({ where: { role: 'cliente', createdAt: dateFilter } }),
			User.count({ where: { role: 'cliente', createdAt: { [Op.between]: [lastPeriodStart, lastPeriodEnd] } } }),
			// TOP PRODUCTOS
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
						where: {
							status: 'pagado',
							createdAt: dateFilter,
						},
					},
				],
				group: ['OrderItem.productName'],
				order: [[literal('"totalSold"'), 'DESC']],
				limit: 10,
			}),

			// HISTORIAL DE VENTAS AGREGADO CON RANGO DINÁMICO
			// HISTORIAL POR MESES
			Order.findAll({
				attributes: [
					[fn('date_trunc', 'month', col('createdAt')), 'month'],
					[fn('SUM', col('total')), 'sales'],
				],
				where: { status: 'pagado' },
				group: ['month'],
				order: [[literal('month'), 'DESC']],
				limit: 24,
			}),

			// --- HISTORIAL POR DÍAS (Para vista Weekly) ---
			Order.findAll({
				attributes: [
					[fn('date_trunc', 'day', col('createdAt')), 'day'],
					[fn('SUM', col('total')), 'sales'],
				],
				where: {
					status: 'pagado',
					createdAt: dateFilter,
				},
				group: ['day'],
				order: [[literal('day'), 'ASC']],
			}),
			// ANÁLISIS DE CATEGORÍAS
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
										where: { status: 'pagado', createdAt: dateFilter },
									},
								],
							},
						],
					},
				],
				group: ['Category.id', 'Category.name'],
				// order: [[literal('"itemsSold"'), 'DESC']],
			}),

			// PERSONALIZACIONES MÁS POPULARES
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
				limit: 10,
			}),
		]);

		// --- PROCESAMIENTO DINÁMICO DEL HISTORIAL ---
		let salesHistory = [];

		if (period === 'general') {
			// En modo general mostrar los últimos 12 meses
			for (let i = 11; i >= 0; i--) {
				const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() - i, 1, 12, 0, 0));
				const found = dbSalesHistory.find((h) => {
					const dbDate = new Date(h.getDataValue('month'));
					return dbDate.getUTCMonth() === d.getUTCMonth() && dbDate.getUTCFullYear() === d.getUTCFullYear();
				});
				salesHistory.push({
					label: d.toISOString(),
					sales: found ? found.getDataValue('sales') : '0',
				});
			}
		} else if (period === 'yearly' || period === 'year') {
			// 12 MESES DEL AÑO SELECCIONADO (Enero -> Diciembre)
			for (let m = 0; m < 12; m++) {
				const d = new Date(Date.UTC(targetYear, m, 1, 12, 0, 0));
				const found = dbSalesHistory.find((h) => {
					const dbDate = new Date(h.getDataValue('month'));
					return dbDate.getUTCMonth() === m && dbDate.getUTCFullYear() === targetYear;
				});
				salesHistory.push({
					label: d.toISOString(),
					sales: found ? found.getDataValue('sales') : '0',
				});
			}
		} else if (period === 'weekly') {
			// 7 DÍAS DE LA SEMANA (De hace 6 días -> Hoy)
			for (let d = 6; d >= 0; d--) {
				const date = new Date(startDate); // Empezamos desde el inicio del rango
				date.setDate(date.getDate() + (6 - d));

				// Sincronizamos con el formato que espera el front pero sin que salte de día
				const labelDate = date.toISOString().split('T')[0];

				const found = dbDailyHistory?.find((h) => {
					const dbDate = new Date(h.getDataValue('day'));
					return dbDate.toISOString().split('T')[0] === labelDate;
				});

				salesHistory.push({
					label: labelDate,
					sales: found ? found.getDataValue('sales') : '0',
				});
			}
		} else {
			// CASO: 'monthly' o cualquier otro (Semanas del mes)
			const lastDayOfMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0));
			const totalDays = lastDayOfMonth.getUTCDate();

			for (let i = 1; i <= totalDays; i += 7) {
				const startW = new Date(Date.UTC(targetYear, targetMonth, i));
				const endW = new Date(Date.UTC(targetYear, targetMonth, Math.min(i + 6, totalDays)));

				const weeklySales =
					dbDailyHistory
						?.filter((h) => {
							const d = new Date(h.getDataValue('day'));
							return d >= startW && d <= endW;
						})
						.reduce((sum, h) => sum + parseFloat(h.getDataValue('sales')), 0) || 0;

				const monthLabel = new Intl.DateTimeFormat('es-PE', { month: 'short' }).format(startW);
				salesHistory.push({
					label: `${startW.getUTCDate().toString().padStart(2, '0')}-${endW.getUTCDate().toString().padStart(2, '0')} ${monthLabel}`,
					sales: weeklySales.toFixed(2),
				});
			}
		}

		const calculateGrowth = (curr: number, last: number) => {
			if (!last || last === 0) return curr > 0 ? 100 : 0;
			return parseFloat((((curr - last) / last) * 100).toFixed(2));
		};

		const categoryAnalysisClean = categoriesData
			.map((cat: any) => ({
				name: cat.name,
				revenue: parseFloat(cat.getDataValue('revenue')) || 0,
				itemsSold: parseInt(cat.getDataValue('itemsSold')) || 0,
			}))
			.sort((a: any, b: any) => b.itemsSold - a.itemsSold);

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
			categoryAnalysis: categoryAnalysisClean,
			topCustomizations: customizationsData.map((cust: any) => ({
				name: cust.optionName,
				count: parseInt(cust.getDataValue('timesOrdered')),
				revenue: parseFloat(cust.getDataValue('totalRevenue')) || 0,
			})),
			topProducts: filteredTopProducts.map((p: any) => ({
				productName: p.getDataValue('productName'),
				totalSold: parseInt(p.getDataValue('totalSold')),
				totalRevenue: parseFloat(p.getDataValue('totalRevenue')),
			})),
			salesHistory,
		};
	};

	static getDashboardStats = async (req: Request, res: Response) => {
		const { period = 'monthly', year, month } = req.query;
		const cacheKey = `dashboard_stats_${period}_${year || 'now'}_${month || 'now'}`;

		const cachedStats = reportCache.get(cacheKey);

		try {
			if (cachedStats) {
				return res.json(cachedStats);
			}

			const stats = await AdminController.getInternalStats(req);
			reportCache.set(cacheKey, stats);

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
		const { period = 'monthly', year, month } = req.query;
		const cacheKey = `report_sales_${period}_${year || 'now'}_${month || 'now'}`;
		const cachedData = reportCache.get(cacheKey);

		const t = await sequelize.transaction();

		try {
			const now = new Date();
			const targetYear = year ? parseInt(year as string) : now.getFullYear();
			const targetMonth = month ? parseInt(month as string) - 1 : now.getMonth();

			let startDate: Date;
			let endDate: Date;
			let periodLabel: string;
			let lastPeriodStart: Date;
			let lastPeriodEnd: Date;

			// --- LÓGICA DE RANGOS (Igual a la anterior) ---
			if (period === 'weekly') {
				endDate = new Date();
				endDate.setHours(23, 59, 59, 999);
				startDate = new Date(endDate);
				startDate.setDate(startDate.getDate() - 7);
				startDate.setHours(0, 0, 0, 0);
				lastPeriodStart = new Date(startDate);
				lastPeriodStart.setDate(lastPeriodStart.getDate() - 7);
				lastPeriodEnd = new Date(startDate);
				lastPeriodEnd.setMilliseconds(-1);
				periodLabel = 'ÚLTIMOS 7 DÍAS';
			} else if (period === 'yearly') {
				startDate = new Date(targetYear, 0, 1, 0, 0, 0, 0);
				endDate = new Date(targetYear, 11, 31, 23, 59, 59, 999);
				lastPeriodStart = new Date(targetYear - 1, 0, 1, 0, 0, 0, 0);
				lastPeriodEnd = new Date(targetYear - 1, 11, 31, 23, 59, 59, 999);
				periodLabel = `AÑO ${targetYear}`;
			} else if (period === 'general') {
				startDate = new Date(0);
				endDate = new Date();
				endDate.setHours(23, 59, 59, 999);
				lastPeriodStart = new Date(0);
				lastPeriodEnd = new Date(0);
				periodLabel = 'HISTORIAL GENERAL TOTAL';
			} else {
				startDate = new Date(targetYear, targetMonth, 1, 0, 0, 0, 0);
				endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);
				lastPeriodStart = new Date(targetYear, targetMonth - 1, 1, 0, 0, 0, 0);
				lastPeriodEnd = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);
				const monthName = new Intl.DateTimeFormat('es-PE', { month: 'long' }).format(startDate);
				periodLabel = `${monthName.toUpperCase()} ${targetYear}`;
			}

			// 💡 2. REVISAR CACHÉ PARA LAS CONSULTAS
			let orders, previousTotal;

			if (cachedData) {
				const data = cachedData as any;
				orders = data.orders;
				previousTotal = data.previousTotal;
			} else {
				// CONSULTAR DATOS SI NO HAY CACHÉ
				const [ordersRaw, lastPeriodTotal] = await Promise.all([
					Order.findAll({
						where: { status: 'pagado', createdAt: { [Op.between]: [startDate, endDate] } },
						include: [{ model: User, as: 'user', attributes: ['name'] }],
						order: [['createdAt', 'ASC']],
						transaction: t,
					}),
					Order.sum('total', {
						where: { status: 'pagado', createdAt: { [Op.between]: [lastPeriodStart, lastPeriodEnd] } },
						transaction: t,
					}),
				]);

				// 💡 Convertimos a objetos planos para evitar errores de .get()
				orders = ordersRaw.map((o) => o.get({ plain: true }));
				previousTotal = Number(lastPeriodTotal) || 0;

				// Guardamos en caché (esto durará 10m o hasta que Render se apague)
				reportCache.set(cacheKey, { orders, previousTotal });
			}

			const grandTotal = orders.reduce((sum: number, o: any) => sum + Number(o.total), 0);
			const growth = previousTotal > 0 ? ((grandTotal - previousTotal) / previousTotal) * 100 : grandTotal > 0 ? 100 : 0;

			// 💡 3. EL CORRELATIVO SIEMPRE SE GENERA (Para auditoría)
			const currentYear = new Date().getFullYear();
			const lastReport = await SalesReport.findOne({
				where: { reportNumber: { [Op.like]: `RP-${currentYear}-%` } },
				order: [['id', 'DESC']],
				transaction: t,
			});

			let nextId = 1;
			if (lastReport) {
				nextId = parseInt(lastReport.reportNumber.split('-')[2]) + 1;
			}
			const reportNumber = `RP-${currentYear}-${nextId.toString().padStart(4, '0')}`;

			await SalesReport.create(
				{
					reportNumber,
					totalAmount: grandTotal,
					orderCount: orders.length,
					userId: (req as any).user.id,
				},
				{ transaction: t },
			);

			await t.commit();

			// 💡 4. GENERACIÓN DEL PDF (Mismo diseño)
			const doc = new PDFDocument({ margin: 50, size: 'A4', bufferPages: true });

			res.on('close', () => {
				doc.end();
			}); // Protección de memoria

			const fileName = `Reporte_Inkari_${reportNumber}.pdf`;
			res.setHeader('Content-Type', 'application/pdf');
			res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
			doc.pipe(res);

			const primaryColor = '#5B3C29';
			const secondaryColor = '#B76B39';
			const textColor = '#2D1F14';

			// --- HEADER ---
			doc.rect(0, 0, 600, 130).fill(primaryColor);
			try {
				const logoPath = path.join(process.cwd(), 'public/assets/logo-inkari-white.png');
				doc.image(logoPath, 50, 35, { width: 50 });
			} catch (e) {}

			doc
				.fillColor('#FFFFFF')
				.fontSize(20)
				.font('Helvetica-Bold')
				.text('INKARI', 110, 45)
				.fontSize(8)
				.font('Helvetica')
				.text('SISTEMA DE GESTIÓN DE VENTAS', 110, 70)
				.text(`EMITIDO POR: ${(req as any).user.name.toUpperCase()}`, 110, 82);

			// Badge y Periodo
			doc.rect(380, 40, 170, 45).fill(secondaryColor);
			doc
				.fillColor('#FFFFFF')
				.font('Helvetica-Bold')
				.fontSize(10)
				.text(`REPORTE: ${reportNumber}`, 390, 50)
				.fontSize(8)
				.text(`PERIODO: ${periodLabel}`, 390, 65);

			// Rango de fechas
			const rangeText =
				period === 'general'
					? `Desde el inicio hasta el ${new Date().toLocaleDateString('es-PE')}`
					: `Rango: ${startDate.toLocaleDateString('es-PE')} al ${endDate.toLocaleDateString('es-PE')}`;

			doc
				.fillColor(textColor)
				.fontSize(12)
				.font('Helvetica-Bold')
				.text('DETALLE DE OPERACIONES FINALIZADAS', 50, 150)
				.fontSize(8)
				.font('Helvetica')
				.fillColor('#666666')
				.text(rangeText, 50, 165);

			// --- TABLA DE ÓRDENES ---
			let currentY = 190;
			const drawTableHeader = (y: number) => {
				doc.fontSize(8).font('Helvetica-Bold').fillColor(primaryColor);
				doc.text('FECHA', 50, y).text('ORDEN #', 130, y).text('CLIENTE', 250, y).text('TOTAL', 480, y, { align: 'right' });
				doc
					.moveTo(50, y + 10)
					.lineTo(550, y + 10)
					.strokeColor('#E5E5E5')
					.lineWidth(0.5)
					.stroke();
			};

			drawTableHeader(currentY);
			currentY += 20;

			orders.forEach((o, index) => {
				if (currentY > 700) {
					doc.addPage();
					currentY = 50;
					drawTableHeader(currentY);
					currentY += 20;
				}
				if (index % 2 === 0) doc.rect(50, currentY - 3, 500, 14).fill('#F9F7F2');

				doc
					.fillColor(textColor)
					.font('Helvetica')
					.fontSize(8)
					.text(new Date(o.createdAt).toLocaleDateString('es-PE'), 50, currentY)
					.text(o.orderNumber, 130, currentY)
					.text(o.user?.name || 'Invitado', 250, currentY)
					.font('Helvetica-Bold')
					.text(`S/ ${Number(o.total).toFixed(2)}`, 480, currentY, { align: 'right' });
				currentY += 15;
			});

			// --- RESUMEN FINAL ---
			if (currentY > 600) {
				doc.addPage();
				currentY = 50;
			}
			currentY += 30;
			const boxWidth = 220;
			const boxX = 330;
			const boxHeight = 95;

			doc.rect(boxX, currentY, boxWidth, boxHeight).fill('#FFFFFF').stroke(primaryColor);
			doc.rect(boxX, currentY, boxWidth, 4).fill(secondaryColor);

			doc
				.fillColor(primaryColor)
				.fontSize(9)
				.font('Helvetica-Bold')
				.text('RESUMEN Y COMPARATIVA', boxX, currentY + 15, { width: boxWidth, align: 'center' });

			doc
				.fontSize(8)
				.font('Helvetica')
				.fillColor(textColor)
				.text(`Órdenes periodo actual: ${orders.length}`, boxX, currentY + 35, { width: boxWidth, align: 'center' });

			// Comparativa (Solo si no es general, o mostrar Vs 0% si lo es)
			const growthColor = growth >= 0 ? '#16a34a' : '#dc2626';
			const growthIcon = growth >= 0 ? '+' : '';
			const comparisonText = period === 'general' ? 'Rendimiento Histórico: ' : 'Vs. Periodo Anterior: ';
			const percentageText = period === 'general' ? 'N/A' : `${growthIcon}${growth.toFixed(2)}%`;

			const totalWidth = doc.widthOfString(comparisonText + percentageText);
			const startX = boxX + (boxWidth - totalWidth) / 2;

			doc
				.fontSize(8)
				.font('Helvetica')
				.fillColor(textColor)
				.text(comparisonText, startX, currentY + 50, { continued: true })
				.fillColor(growthColor)
				.font('Helvetica-Bold')
				.text(percentageText);

			doc
				.moveTo(boxX + 40, currentY + 68)
				.lineTo(boxX + boxWidth - 40, currentY + 68)
				.strokeColor('#E5E5E5')
				.lineWidth(0.5)
				.stroke();

			doc
				.fontSize(11)
				.font('Helvetica-Bold')
				.fillColor(secondaryColor)
				.text(`TOTAL NETO: S/ ${grandTotal.toFixed(2)}`, boxX, currentY + 78, { width: boxWidth, align: 'center' });

			doc.end();
		} catch (error) {
			if (t) await t.rollback();
			res.status(500).json({ error: 'Error PDF' });
		}
	};

	static exportProductsPDF = async (req: Request, res: Response) => {
		const cacheKey = `report_products_all`;
		const cachedData = reportCache.get(cacheKey);

		try {
			let allProducts, topSellers, totalValue;

			if (!cachedData) {
				const [productsResult, topSellersResult, inventoryAgregation] = await Promise.all([
					Product.findAll({
						include: [{ model: Category, as: 'category', attributes: ['name'] }],
						order: [['stock', 'ASC']],
					}),
					OrderItem.findAll({
						attributes: [
							'productId',
							'productName',
							[fn('SUM', col('quantity')), 'totalSold'],
							[fn('SUM', col('subtotal')), 'totalRevenue'],
						],
						group: ['productId', 'productName'],
						order: [[literal('"totalSold"'), 'DESC']],
						limit: 5,
					}),
					Product.findAll({
						attributes: [[fn('SUM', literal('"basePrice" * "stock"')), 'totalValue']],
						raw: true,
					}),
				]);

				// Convertimos a objetos planos para el caché
				allProducts = productsResult.map((p) => p.get({ plain: true }));
				topSellers = topSellersResult.map((t) => t.get({ plain: true }));
				totalValue = inventoryAgregation[0] ? Number((inventoryAgregation[0] as any).totalValue) : 0;

				reportCache.set(cacheKey, { allProducts, topSellers, totalValue });
			} else {
				const data = cachedData as any;
				allProducts = data.allProducts;
				topSellers = data.topSellers;
				totalValue = data.totalValue;
			}

			const currentYear = new Date().getFullYear();
			const lastReport = await ProductsReport.findOne({
				where: { reportNumber: { [Op.like]: `RPP-${currentYear}-%` } },
				order: [['id', 'DESC']],
			});

			let nextId = 1;
			if (lastReport) {
				const parts = lastReport.reportNumber.split('-');
				nextId = parseInt(parts[parts.length - 1]) + 1;
			}
			const reportNumber = `RPP-${currentYear}-${nextId.toString().padStart(4, '0')}`;

			await ProductsReport.create({
				reportNumber,
				inventoryValue: totalValue,
				productCount: allProducts.length,
				userId: (req as any).user.id,
			});

			// --- INICIAR PDF ---
			const doc = new PDFDocument({ margin: 50, size: 'A4' });

			res.on('close', () => {
				doc.end();
			});

			const fileName = `Reporte_Inventario_${reportNumber}.pdf`;
			res.setHeader('Content-Type', 'application/pdf');
			res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
			doc.pipe(res);

			const primaryColor = '#5B3C29';
			const secondaryColor = '#B76B39';
			const textColor = '#2D1F14';

			// --- HEADER ---
			doc.rect(0, 0, 600, 130).fill(primaryColor);
			try {
				const logoPath = path.join(process.cwd(), 'public/assets/logo-inkari-white.png');
				doc.image(logoPath, 50, 35, { width: 50 });
			} catch (e) {}

			doc
				.fillColor('#FFFFFF')
				.fontSize(20)
				.font('Helvetica-Bold')
				.text('INKARI', 110, 45)
				.fontSize(8)
				.font('Helvetica')
				.text('REPORTE ESTRATÉGICO DE PRODUCTOS', 110, 70)
				.text(`RESPONSABLE: ${(req as any).user.name.toUpperCase()}`, 110, 82);

			doc.rect(380, 40, 170, 45).fill(secondaryColor);
			doc
				.fillColor('#FFFFFF')
				.font('Helvetica-Bold')
				.fontSize(10)
				.text(`CÓDIGO: ${reportNumber}`, 390, 50)
				.fontSize(8)
				.text(`FECHA: ${new Date().toLocaleDateString('es-PE')}`, 390, 65);

			// --- BLOQUE DE MÉTRICAS ---
			let currentY = 150;
			doc.rect(50, currentY, 500, 50).fill('#F9F7F2').stroke(primaryColor);
			doc
				.fillColor(primaryColor)
				.fontSize(8)
				.font('Helvetica-Bold')
				.text('VALOR TOTAL ESTIMADO', 70, currentY + 15)
				.text('ITEMS EN CATÁLOGO', 250, currentY + 15)
				.text('ALERTAS DE STOCK', 420, currentY + 15);

			const criticalCount = allProducts.filter((p: any) => p.stock <= 5).length;
			doc
				.fillColor(textColor)
				.fontSize(14)
				.text(`S/ ${totalValue.toFixed(2)}`, 70, currentY + 28)
				.text(`${allProducts.length}`, 250, currentY + 28);
			doc.fillColor(criticalCount > 0 ? '#dc2626' : '#16a34a').text(`${criticalCount}`, 420, currentY + 28);

			// --- TOP SELLERS  ---
			currentY = 220;
			doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold').text('TOP 5 PRODUCTOS MÁS VENDIDOS', 50, currentY);
			currentY += 20;

			topSellers.forEach((item: any, i: number) => {
				const revenue = Number(item.totalRevenue || 0).toFixed(2);
				doc.rect(50, currentY, 500, 20).fill(i % 2 === 0 ? '#FFFFFF' : '#F9F7F2');
				doc
					.fillColor(textColor)
					.fontSize(8)
					.font('Helvetica')
					.text(`${i + 1}. ${item.productName}`, 60, currentY + 6); // 💡 item.productName
				doc.font('Helvetica-Bold').text(`S/ ${revenue}`, 450, currentY + 6, { align: 'right', width: 80 });
				currentY += 20;
			});

			// --- ANÁLISIS DE POPULARIDAD ---
			currentY += 10;
			doc
				.fillColor(textColor)
				.fontSize(9)
				.font('Helvetica-Bold')
				.text('PARTICIPACIÓN POR VOLUMEN (UNIDADES VENDIDAS)', 50, currentY);
			currentY += 20;

			const maxQty = Math.max(...topSellers.map((item: any) => Number(item.totalSold || 0)));
			const chartMaxWidth = 300;

			topSellers.forEach((item: any) => {
				const qty = Number(item.totalSold || 0);
				const barWidth = maxQty > 0 ? (qty / maxQty) * chartMaxWidth : 0;

				doc
					.fillColor(textColor)
					.fontSize(7)
					.font('Helvetica')
					.text(item.productName.toUpperCase(), 50, currentY + 5);

				doc.rect(150, currentY, barWidth, 10).fill(primaryColor);
				doc
					.fillColor('#666666')
					.fontSize(7)
					.font('Helvetica-Bold')
					.text(`${qty} und.`, 150 + barWidth + 5, currentY + 3);

				currentY += 18;
			});

			doc
				.fillColor('#999999')
				.fontSize(6)
				.font('Helvetica-Oblique')
				.text(
					'* Este gráfico representa el flujo de salida de productos, independientemente de su valor monetario.',
					50,
					currentY,
				);

			// --- TABLA DE STOCK ---
			currentY += 20;
			doc.fillColor(primaryColor).fontSize(11).font('Helvetica-Bold').text('ESTADO DE EXISTENCIAS (STOCK)', 50, currentY);
			currentY += 20;

			doc.rect(50, currentY, 500, 18).fill(primaryColor);
			doc
				.fillColor('#FFFFFF')
				.fontSize(7)
				.font('Helvetica-Bold')
				.text('PRODUCTO', 60, currentY + 6)
				.text('CATEGORÍA', 230, currentY + 6)
				.text('PRECIO BASE', 380, currentY + 6)
				.text('STOCK', 480, currentY + 6, { align: 'right', width: 50 });

			currentY += 18;
			allProducts.forEach((p: any, index: number) => {
				if (currentY > 750) {
					doc.addPage();
					currentY = 50;
				}
				if (index % 2 === 0) doc.rect(50, currentY, 500, 15).fill('#F9F7F2');

				doc.fillColor(textColor).font('Helvetica').fontSize(7);
				doc.text(p.name.toUpperCase(), 60, currentY + 4);
				doc.text(p.category?.name || 'SIN CAT.', 230, currentY + 4);
				doc.text(`S/ ${Number(p.basePrice).toFixed(2)}`, 380, currentY + 4);

				if (p.stock <= 5) doc.fillColor('#dc2626').font('Helvetica-Bold');
				doc.text(`${p.stock} UNID.`, 480, currentY + 4, { align: 'right', width: 50 });
				currentY += 15;
			});

			doc.end();
		} catch (error: any) {
			console.error(error);
			if (!res.headersSent) res.status(500).json({ error: 'Error al generar reporte' });
		}
	};
}
