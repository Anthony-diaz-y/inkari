'use client';

import { Card } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SalesHistory } from '../../types/dashboard.types';
import { HelpCircle, TrendingUp } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

export const SalesHistoryChart = ({ data, period }: { data: SalesHistory[]; period: string }) => {
	const [showInfo, setShowInfo] = useState(false);
	const formattedData = data.map((item) => {
		let labelText = item.label || '';

		if (item.label && (item.label.includes('T') || item.label.length === 10)) {
			const date = new Date(item.label);

			if (!isNaN(date.getTime())) {
				// Verificar que la fecha sea válida
				if (period === 'weekly') {
					const dayName = date.toLocaleString('es-PE', { weekday: 'short', timeZone: 'UTC' });
					labelText = `${dayName.toUpperCase().replace('.', '')} ${date.getUTCDate()}`;
				} else if (period === 'yearly' || period === 'year' || period === 'general') {
					const monthShort = date.toLocaleString('es-PE', { month: 'short', timeZone: 'UTC' });
					labelText = `${monthShort.toUpperCase().replace('.', '')} ${date.getUTCFullYear().toString().slice(-2)}`;
				}
			}
		} else {
			// Si el backend ya mandó "01-07 Ene", lo pasamos a Mayúsculas para mantener el estilo
			labelText = (item.label || '').toUpperCase();
		}

		return {
			...item,
			displayLabel: labelText,
			salesValue: Number(item.sales || 0),
		};
	});

	return (
		<Card className="p-6 border-none shadow-sm bg-card/50 backdrop-blur-sm h-[400px]">
			<div className="mb-6 flex justify-between items-start">
				<div>
					<div className="flex items-center gap-2 mb-1">
						<div className="p-2 bg-orange-100 rounded-lg">
							<TrendingUp className="h-4 w-4 text-orange-700" />
						</div>
						<div className="flex items-center gap-1.5">
							<h3 className="text-lg font-bold text-foreground">Historial de Ventas</h3>

							{/* Tooltip Informativo */}
							<div className="relative" onMouseEnter={() => setShowInfo(true)} onMouseLeave={() => setShowInfo(false)}>
								<HelpCircle size={14} className="text-muted-foreground opacity-40 cursor-help" />
								<AnimatePresence mode="wait">
									{showInfo && (
										<motion.div
											initial={{ opacity: 0, y: 10 }}
											animate={{ opacity: 1, y: 0 }}
											exit={{ opacity: 0 }}
											className="absolute bottom-full left-0 mb-2 w-64 z-50 pointer-events-none"
										>
											<div className="bg-[#1A1A1A] text-white text-[10px] p-2.5 rounded-lg shadow-2xl relative leading-tight">
												<b>Ingresos Brutos:</b> Representa la suma total de las ventas (subtotales) antes de descuentos, basada en
												órdenes con estado "pagado".
												<br />
												<b>Tendencia:</b>{' '}
												{period === 'monthly'
													? 'Análisis por bloques semanales.'
													: 'Evolución temporal según el filtro seleccionado.'}
												<div className="absolute top-full left-2 border-8 border-transparent border-t-[#1A1A1A]" />
											</div>
										</motion.div>
									)}
								</AnimatePresence>
							</div>
						</div>
					</div>
					<p className="text-xs text-muted-foreground italic">
						{period === 'weekly'
							? 'Rendimiento diario de la semana'
							: period === 'monthly'
								? 'Evolución por semanas del mes'
								: 'Evolución de ingresos brutos'}
					</p>
				</div>
			</div>

			<div className="h-[300px] w-full">
				<ResponsiveContainer width="100%" height="100%">
					<AreaChart data={formattedData} margin={{ top: 10, right: 35, left: -20, bottom: 0 }}>
						<defs>
							<linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
								<stop offset="5%" stopColor="#5B3C29" stopOpacity={0.3} />
								<stop offset="95%" stopColor="#5B3C29" stopOpacity={0} />
							</linearGradient>
						</defs>
						<CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E1CEB2" opacity={0.5} />
						<XAxis
							dataKey="displayLabel"
							axisLine={false}
							tickLine={false}
							tick={{
								fill: '#8B6C5B',
								fontSize: period === 'monthly' ? 8 : 10, // Fuente un poco más chica si es rango largo
								fontWeight: 600,
							}}
							dy={10}
							interval={0} // Muestra todos los labels
						/>
						<YAxis
							axisLine={false}
							tickLine={false}
							tick={{ fill: '#8B6C5B', fontSize: 10 }}
							tickFormatter={(value) => `S/${value}`}
						/>
						<Tooltip
							contentStyle={{
								backgroundColor: '#1A1A1A',
								border: 'none',
								borderRadius: '8px',
								color: '#FFF',
								fontSize: '12px',
							}}
							itemStyle={{ color: '#E1CEB2' }}
							cursor={{ stroke: '#B76B39', strokeWidth: 2 }}
							formatter={(value: any) => [`S/ ${Number(value).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`, 'Ventas']}
							labelStyle={{ marginBottom: '4px', color: '#E1CEB2', fontWeight: 'bold' }}
						/>
						<Area
							type="monotone"
							dataKey="salesValue"
							stroke="#5B3C29"
							strokeWidth={3}
							fillOpacity={1}
							fill="url(#colorSales)"
							animationDuration={2000}
						/>
					</AreaChart>
				</ResponsiveContainer>
			</div>
		</Card>
	);
};
