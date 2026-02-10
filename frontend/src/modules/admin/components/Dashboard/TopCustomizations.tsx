'use client';

import { Card } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import { HelpCircle, Plus, Wand2 } from 'lucide-react';
import { useState } from 'react';

interface CustomizationData {
	name: string;
	count: number;
	revenue: number;
}

interface TopCustomizationsProps {
	data: CustomizationData[];
}

export const TopCustomizations = ({ data }: TopCustomizationsProps) => {
	const [showInfo, setShowInfo] = useState(false);

	return (
		<Card className="p-6 border-none shadow-sm bg-card/50 backdrop-blur-sm h-full flex flex-col font-poppins relative overflow-visible">
			<Plus className="absolute -top-2 -right-2 h-16 w-16 text-[#5B3C29] opacity-[0.03] rotate-12 pointer-events-none" />

			{/* HEADER CON TOOLTIP */}
			<div className="mb-6">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<div className="p-2 bg-orange-100 rounded-lg">
							<Wand2 className="h-4 w-4 text-[#B76B39]" />
						</div>
						<div className="flex items-center gap-1.5">
							<h3 className="text-lg font-bold text-foreground">Extras Favoritos</h3>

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
												<b>Elecciones:</b> Conteo total de veces que se añadió este extra a un producto.
												<br />
												<b>Ingreso Extra:</b> Ingreso bruto generado exclusivamente por este complemento.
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
					Complementos más pedidos
				</p>
			</div>

			{/* CONTENEDOR CON SCROLL */}
			<div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3" style={{ maxHeight: '385px' }}>
				{data.length > 0 ? (
					data.map((item, i) => (
						<motion.div
							key={item.name}
							initial={{ opacity: 0, x: 10 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ delay: i * 0.05 }}
							className="flex justify-between items-center p-3 rounded-lg bg-[#FBF9F4]/50 hover:bg-[#F2EDE3] transition-colors group"
						>
							<div className="flex flex-col">
								<span className="text-sm font-bold text-foreground group-hover:text-[#5B3C29] transition-colors">
									{item.name}
								</span>
								<span className="text-[9px] font-bold text-muted-foreground uppercase">{item.count} elecciones</span>
							</div>

							<div className="text-right">
								<span className="text-xs font-black text-[#5B3C29] block">
									S/ {item.revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
								</span>
								<span className="text-[8px] font-bold text-green-600 uppercase tracking-tighter">Ingreso Extra</span>
							</div>
						</motion.div>
					))
				) : (
					<div className="h-full flex flex-col items-center justify-center py-12 border-2 border-dashed border-[#F2EDE3] rounded-xl">
						<Plus className="h-8 w-8 text-muted-foreground/20 mb-2" />
						<p className="text-xs text-muted-foreground italic font-medium">No hay registros aún</p>
					</div>
				)}
			</div>
		</Card>
	);
};
