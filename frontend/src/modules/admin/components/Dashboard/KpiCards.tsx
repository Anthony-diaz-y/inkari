'use client';

import { Card } from '@/components/ui/card';
import { animate, motion, AnimatePresence } from 'framer-motion';
import { CreditCard, DollarSign, ShoppingCart, TrendingDown, TrendingUp, Users, HelpCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface KpiData {
	label: string;
	value: number;
	growth?: number;
	icon: React.ElementType;
	prefix?: string;
	tooltip: string;
	footerLabel?: string;
	footerValue?: number;
}

interface KpiCardProps {
	sales: { value: number; growth: number };
	netRevenue: { value: number };
	discounts: { value: number };
	orders: { value: number; growth: number };
	customers: { value: number; growth: number };
	avgTicket: { value: number };
}

const container = {
	hidden: { opacity: 0 },
	show: {
		opacity: 1,
		transition: { staggerChildren: 0.1 },
	},
};

const item = {
	hidden: { y: 20, opacity: 0 },
	show: { y: 0, opacity: 1 },
};

const AnimatedNumber = ({ value, prefix = '' }: { value: number; prefix?: string }) => {
	const ref = useRef<HTMLSpanElement>(null);
	useEffect(() => {
		const node = ref.current;
		if (!node) return;
		const controls = animate(0, value, {
			duration: 1.5,
			ease: 'easeOut',
			onUpdate(v) {
				node.textContent =
					prefix +
					v.toLocaleString('en-US', {
						minimumFractionDigits: v % 1 === 0 ? 0 : 2,
						maximumFractionDigits: 2,
					});
			},
		});
		return () => controls.stop();
	}, [value, prefix]);
	return <span ref={ref}>0</span>;
};

export const KpiCards = ({ sales, netRevenue, discounts, orders, customers, avgTicket }: KpiCardProps) => {
	const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

	const kpiList: KpiData[] = [
		{
			label: 'Ventas Brutas',
			value: sales.value,
			growth: sales.growth,
			icon: DollarSign,
			prefix: 'S/ ',
			footerLabel: 'Ingreso Real (Neto)',
			footerValue: netRevenue.value,
			tooltip: 'Suma de precios de lista. El Ingreso Real es lo recaudado tras descuentos y cupones.',
		},
		{
			label: 'Pedidos',
			value: orders.value,
			growth: orders.growth,
			icon: ShoppingCart,
			tooltip: 'Número total de transacciones pagadas con éxito en el sistema.',
		},
		{
			label: 'Clientes',
			value: customers.value,
			growth: customers.growth,
			icon: Users,
			tooltip: 'Usuarios únicos que han realizado pedidos en el rango de tiempo seleccionado.',
		},
		{
			label: 'Ticket Promedio',
			value: avgTicket.value,
			icon: CreditCard,
			prefix: 'S/ ',
			footerLabel: 'Total Ahorrado',
			footerValue: discounts.value,
			tooltip: 'Monto promedio por compra. El ahorro refleja el total de descuentos aplicados.',
		},
	];

	return (
		<motion.div
			variants={container}
			initial="hidden"
			animate="show"
			className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
		>
			{kpiList.map((kpi) => {
				const Icon = kpi.icon;
				const isPositive = (kpi.growth ?? 0) >= 0;

				return (
					<motion.div key={kpi.label} variants={item}>
						<Card className="p-6 border-none shadow-sm hover:shadow-md transition-all duration-300 bg-card/50 backdrop-blur-sm group relative h-full flex flex-col justify-between overflow-hidden">
							{/* Icono de fondo decorativo */}
							<div className="absolute -right-2 -bottom-2 opacity-5 text-[#5B3C29] group-hover:scale-110 transition-transform duration-500 pointer-events-none">
								<Icon size={80} />
							</div>

							<div>
								<div className="flex justify-between items-start mb-4 relative z-10">
									<div className="p-3 bg-[#F2EDE3] rounded-xl group-hover:rotate-6 transition-transform duration-300">
										<Icon className="h-6 w-6 text-[#5B3C29]" />
									</div>

									<div className="flex items-center gap-2">
										{kpi.growth !== undefined && (
											<div
												className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${isPositive ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'}`}
											>
												{isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
												{Math.abs(kpi.growth)}%
											</div>
										)}

										{/* Botón de Ayuda con Tooltip */}
										<div
											className="relative"
											onMouseEnter={() => setActiveTooltip(kpi.label)}
											onMouseLeave={() => setActiveTooltip(null)}
										>
											<HelpCircle
												size={16}
												className="text-muted-foreground opacity-40 hover:opacity-100 transition-opacity cursor-help"
											/>
											<AnimatePresence mode="wait">
												{activeTooltip === kpi.label && (
													<motion.div
														initial={{ opacity: 0, y: 10 }}
														animate={{ opacity: 1, y: 0 }}
														exit={{ opacity: 0, y: 5 }}
														className="absolute bottom-full right-0 mb-2 w-48 z-50"
													>
														<div className="bg-[#1A1A1A] text-white text-[10px] p-2 rounded shadow-xl relative leading-tight">
															{kpi.tooltip}
															<div className="absolute top-full right-1.5 border-8 border-transparent border-t-[#1A1A1A]" />
														</div>
													</motion.div>
												)}
											</AnimatePresence>
										</div>
									</div>
								</div>

								<div className="space-y-1 relative z-10">
									<h3 className="text-2xl font-bold text-foreground tracking-tight">
										<AnimatedNumber value={Number(kpi.value)} prefix={kpi.prefix} />
									</h3>
									<p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{kpi.label}</p>
								</div>
							</div>

							{kpi.footerLabel && (
								<div className="mt-4 pt-4 border-t border-[#F2EDE3] relative z-10">
									<div className="flex justify-between items-center">
										<span className="text-[9px] font-bold text-muted-foreground uppercase">{kpi.footerLabel}</span>
										<span className="text-xs font-extrabold text-[#5B3C29]">
											S/ {kpi.footerValue?.toLocaleString('en-US', { minimumFractionDigits: 2 })}
										</span>
									</div>
								</div>
							)}
						</Card>
					</motion.div>
				);
			})}
		</motion.div>
	);
};
