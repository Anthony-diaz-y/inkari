'use client';

import { Card } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import { HelpCircle, Layers } from 'lucide-react';
import { useState } from 'react';

interface CategoryData {
	name: string;
	revenue: number;
	itemsSold: number;
}

export const CategoryAnalysis = ({ data }: { data: CategoryData[] }) => {
	const [showInfo, setShowInfo] = useState(false);
	const totalRevenue = data.reduce((acc, curr) => acc + curr.revenue, 0);

	return (
		<Card className="p-6 border-none shadow-sm bg-card/50 backdrop-blur-sm h-full font-poppins">
			{/* HEADER CON TOOLTIP */}
			<div className="mb-6">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<div className="p-2 bg-orange-100 rounded-lg">
							<Layers className="h-4 w-4 text-orange-700" />
						</div>
						<div className="flex items-center gap-1.5">
							<h3 className="text-lg font-bold text-foreground">Ingresos por Categoría</h3>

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
												<b>Participación:</b> Representa el peso porcentual de cada categoría sobre el total de ingresos brutos
												del periodo.
												<br />
												<b>Items Sold:</b> Cantidad física de productos vendidos en esta categoría.
												<div className="absolute top-full left-2 border-8 border-transparent border-t-[#1A1A1A]" />
											</div>
										</motion.div>
									)}
								</AnimatePresence>
							</div>
						</div>
					</div>
				</div>
				<p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold ml-10 mt-1">
					Distribución segmentada de ventas
				</p>
			</div>

			<div className="flex-1 overflow-y-auto pr-2 space-y-6 custom-scrollbar" style={{ maxHeight: '385px' }}>
				{data.map((cat, i) => {
					const percentage = totalRevenue > 0 ? (cat.revenue / totalRevenue) * 100 : 0;

					return (
						<div key={cat.name} className="space-y-2">
							<div className="flex justify-between items-end">
								<div>
									<span className="text-xs font-black text-foreground uppercase tracking-tight">{cat.name}</span>
									<p className="text-[9px] text-muted-foreground font-bold">{cat.itemsSold} UNIDADES VENDIDAS</p>
								</div>
								<div className="text-right">
									<span className="text-sm font-black text-[#5B3C29]">
										S/ {cat.revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
									</span>
									<p className="text-[9px] text-green-600 font-bold">{percentage.toFixed(1)}% DEL TOTAL</p>
								</div>
							</div>

							<div className="h-2 w-full bg-[#F2EDE3] rounded-full overflow-hidden shadow-inner">
								<motion.div
									initial={{ width: 0 }}
									animate={{ width: `${percentage}%` }}
									transition={{ duration: 1, delay: i * 0.1, ease: 'easeOut' }}
									className="h-full bg-gradient-to-r from-[#5B3C29] to-[#B76B39] rounded-full"
								/>
							</div>
						</div>
					);
				})}
			</div>
		</Card>
	);
};
