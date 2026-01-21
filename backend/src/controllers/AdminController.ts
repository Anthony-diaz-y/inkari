import path from 'path';
import { Request, Response } from 'express';
import { Op, fn, col, literal } from 'sequelize';
import { Order, User, Product, OrderItem, OrderItemCustomization, Category, AISuggestion, SalesReport } from '../models';
import ActivityLog from '../models/admin/ActivityLog';
import PDFDocument from 'pdfkit';
import { logActivity } from '../utils/logger';
import { generateBusinessSuggestions } from '../services/AIService';
import sequelize from '../config/db';

export default class AdminController {
	private static getInternalStats = async (req: Request) => {
		const { period = 'monthly', year, month } = req.query;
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
		} else {
			// Mes actual: 1ero del mes a las 00:00:00 UTC
			startDate = new Date(Date.UTC(targetYear, targetMonth, 1, 0, 0, 0, 0));
			// Último día del mes: Día 0 del mes siguiente a las 23:59:59 UTC
			endDate = new Date(Date.UTC(targetYear, targetMonth + 1, 0, 23, 59, 59, 999));

			// Mes anterior
			lastPeriodStart = new Date(Date.UTC(targetYear, targetMonth - 1, 1, 0, 0, 0, 0));
			lastPeriodEnd = new Date(Date.UTC(targetYear, targetMonth, 0, 23, 59, 59, 999));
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
			dbSalesHistory, // Cambiamos el nombre para procesarlo luego
			dbDailyHistory, // Nueva variable para historial diario
			categoriesData,
			customizationsData,
		] = await Promise.all([
			// KPI ACTUAL: Ahora usa [startDate, endDate] en lugar de fixedStartCurrent
			Order.sum('subtotal', { where: { status: 'pagado', createdAt: { [Op.between]: [startDate, endDate] } } }),
			Order.sum('subtotal', { where: { status: 'pagado', createdAt: { [Op.between]: [lastPeriodStart, lastPeriodEnd] } } }),
			Order.sum('total', { where: { status: 'pagado', createdAt: { [Op.between]: [startDate, endDate] } } }),
			Order.count({ where: { status: 'pagado', createdAt: { [Op.between]: [startDate, endDate] } } }),
			Order.count({ where: { status: 'pagado', createdAt: { [Op.between]: [lastPeriodStart, lastPeriodEnd] } } }),
			User.count({ where: { role: 'cliente', createdAt: { [Op.between]: [startDate, endDate] } } }),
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
						where: { status: 'pagado', createdAt: { [Op.between]: [startDate, endDate] } },
					},
				],
				group: ['productName', 'OrderItem.productName'],
				order: [[literal('"totalSold"'), 'DESC']],
				limit: 5,
			}),

			// HISTORIAL DE VENTAS
			// HISTORIAL POR MESES ¿¿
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
					createdAt: { [Op.between]: [startDate, endDate] },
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
				limit: 5,
			}),
		]);

		// --- PROCESAMIENTO DINÁMICO DEL HISTORIAL ---
		let salesHistory = [];

		if (period === 'yearly' || period === 'year') {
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
			// 6 MESES HACIA ATRÁS (Vista Mensual)
			for (let i = 5; i >= 0; i--) {
				const d = new Date(Date.UTC(targetYear, targetMonth - i, 1, 12, 0, 0));
				const found = dbSalesHistory.find((h) => {
					const dbDate = new Date(h.getDataValue('month'));
					return dbDate.getUTCMonth() === d.getUTCMonth() && dbDate.getUTCFullYear() === d.getUTCFullYear();
				});
				salesHistory.push({
					label: d.toISOString(),
					sales: found ? found.getDataValue('sales') : '0',
				});
			}
		}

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
		const t = await sequelize.transaction();

		try {
			// OBTENER FILTROS
			const { period = 'monthly', year, month } = req.query;
			const now = new Date();
			const targetYear = year ? parseInt(year as string) : now.getFullYear();
			const targetMonth = month ? parseInt(month as string) - 1 : now.getMonth();

			let startDate: Date;
			let endDate: Date;
			let periodLabel: string;
			let lastPeriodStart: Date;
			let lastPeriodEnd: Date;

			// CÁLCULO DE RANGOS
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
			} else {
				startDate = new Date(targetYear, targetMonth, 1, 0, 0, 0, 0);
				endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);

				lastPeriodStart = new Date(targetYear, targetMonth - 1, 1, 0, 0, 0, 0);
				lastPeriodEnd = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);
				const monthName = new Intl.DateTimeFormat('es-PE', { month: 'long' }).format(startDate);
				periodLabel = `${monthName.toUpperCase()} ${targetYear}`;
			}

			// CONSULTAR ORDENES DEL PERIODO
			const [orders, lastPeriodTotal] = await Promise.all([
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

			const grandTotal = orders.reduce((sum, o) => sum + Number(o.total), 0);
			const previousTotal = Number(lastPeriodTotal) || 0;

			const growth = previousTotal > 0 ? ((grandTotal - previousTotal) / previousTotal) * 100 : grandTotal > 0 ? 100 : 0;

			// GENERAR CORRELATIVO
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

			// DISEÑO DEL PDF
			const doc = new PDFDocument({ margin: 50, size: 'A4', bufferPages: true });
			const fileName = `Reporte_Inkari_${reportNumber}.pdf`;
			res.setHeader('Content-Type', 'application/pdf');
			res.setHeader(
				'Content-Disposition',
				`attachment; filename="${fileName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
			);
			doc.pipe(res);

			const primaryColor = '#5B3C29';
			const secondaryColor = '#B76B39';
			const textColor = '#2D1F14';

			// Header con Logo y Emisor
			doc.rect(0, 0, 600, 130).fill(primaryColor);
			const logoPath = path.join(process.cwd(), 'public/assets/logo-inkari-white.png');
			try {
				doc.image(logoPath, 50, 35, { width: 50 });
			} catch (e) {}

			doc
				.fillColor('#FFFFFF')
				.fontSize(20)
				.font('Helvetica-Bold')
				.text('INKARI CAFETERÍA', 110, 45)
				.fontSize(8)
				.font('Helvetica')
				.text('SISTEMA DE GESTIÓN DE VENTAS', 110, 70)
				.text(`EMITIDO POR: ${(req as any).user.name.toUpperCase()}`, 110, 82);

			// Badge de Reporte y RANGO DE FECHAS
			doc.rect(380, 40, 170, 45).fill(secondaryColor);
			doc
				.fillColor('#FFFFFF')
				.font('Helvetica-Bold')
				.fontSize(10)
				.text(`REPORTE: ${reportNumber}`, 390, 50)
				.fontSize(8)
				.text(`PERIODO: ${periodLabel}`, 390, 65);

			doc
				.fillColor(textColor)
				.fontSize(12)
				.font('Helvetica-Bold')
				.text('DETALLE DE OPERACIONES FINALIZADAS', 50, 150)
				.fontSize(8)
				.font('Helvetica')
				.fillColor('#666666')
				.text(`Rango: ${startDate.toLocaleDateString('es-PE')} al ${endDate.toLocaleDateString('es-PE')}`, 50, 165);

			// --- TABLA ---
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

			// --- CIERRE DE CAJA (RESUMEN) ---
			if (currentY > 600) {
				doc.addPage();
				currentY = 50;
			}

			currentY += 30;
			const boxWidth = 220;
			const boxX = 330;
			const boxHeight = 95; // Aumentado para que quepa el total neto

			// Dibujar el contenedor
			doc.rect(boxX, currentY, boxWidth, boxHeight).fill('#FFFFFF').stroke(primaryColor);
			doc.rect(boxX, currentY, boxWidth, 4).fill(secondaryColor);

			// Título
			doc
				.fillColor(primaryColor)
				.fontSize(9)
				.font('Helvetica-Bold')
				.text('RESUMEN Y COMPARATIVA', boxX, currentY + 15, { width: boxWidth, align: 'center' });

			// Órdenes procesadas
			doc
				.fontSize(8)
				.font('Helvetica')
				.fillColor(textColor)
				.text(`Órdenes periodo actual: ${orders.length}`, boxX, currentY + 35, { width: boxWidth, align: 'center' });

			// Línea de comparativa
			const growthColor = growth >= 0 ? '#16a34a' : '#dc2626';
			const growthIcon = growth >= 0 ? '+' : '';
			const comparisonText = 'Vs. Periodo Anterior: ';
			const percentageText = `${growthIcon}${growth.toFixed(2)}%`;

			// Calculamos el ancho total para centrar ambos textos como un bloque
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

			// Separador interno
			doc
				.moveTo(boxX + 40, currentY + 68)
				.lineTo(boxX + boxWidth - 40, currentY + 68)
				.strokeColor('#E5E5E5')
				.lineWidth(0.5)
				.stroke();

			// TOTAL NETO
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
}
