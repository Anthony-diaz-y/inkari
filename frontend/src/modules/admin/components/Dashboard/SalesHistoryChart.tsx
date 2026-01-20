'use client';

import { Card } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { SalesHistory } from '../../types/dashboard.types';
import { TrendingUp } from 'lucide-react';

export const SalesHistoryChart = ({ data, period }: { data: SalesHistory[]; period: string }) => {
	const isYearly = period === 'yearly' || period === 'year';

	const formattedData = data.map((item) => {
		const date = new Date(item.label || '');

		let labelText = '';

		if (period === 'weekly') {
			// "LUN 19"
			const dayName = date.toLocaleString('es-ES', { weekday: 'short', timeZone: 'UTC' });
			labelText = `${dayName.toUpperCase().replace('.', '')} ${date.getUTCDate()}`;
		} else if (period === 'yearly' || period === 'year') {
			// "ENE 26"
			const monthShort = date.toLocaleString('es-ES', { month: 'short', timeZone: 'UTC' });
			labelText = `${monthShort.toUpperCase().replace('.', '')} ${date.getUTCFullYear().toString().slice(-2)}`;
		} else {
			// "ENERO"
			const monthLong = date.toLocaleString('es-ES', { month: 'long', timeZone: 'UTC' });
			labelText = monthLong.toUpperCase();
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
						<div className="p-2 bg-blue-100 rounded-lg">
							<TrendingUp className="h-4 w-4 text-blue-700" />
						</div>
						<h3 className="text-lg font-bold text-foreground">Historial de Ventas</h3>
					</div>
					<p className="text-xs text-muted-foreground italic">
						{period === 'weekly' ? 'Rendimiento diario de la semana' : 'Evolución de ingresos brutos'}
					</p>
				</div>
			</div>

			<div className="h-[300px] w-full">
				<ResponsiveContainer width="100%" height="100%">
					<AreaChart data={formattedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
								fontSize: period === 'weekly' ? 10 : 9,
								fontWeight: 600,
							}}
							dy={10}
							interval={0}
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
							formatter={(value: any) => [`S/ ${Number(value).toLocaleString()}`, 'Ventas']}
							labelStyle={{ marginBottom: '4px', color: '#8B6C5B', fontWeight: 'bold' }}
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
