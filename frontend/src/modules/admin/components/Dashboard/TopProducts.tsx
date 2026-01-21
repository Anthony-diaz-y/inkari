'use client';

import { Card } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import { Coffee, HelpCircle, Tag, Trophy } from 'lucide-react';
import { useState } from 'react';
import { TopProduct } from '../../types/dashboard.types';

export const TopProducts = ({ products }: { products: TopProduct[] }) => {
	const [showInfo, setShowInfo] = useState(false);

	const hasProducts = products && products.length > 0;

	return (
		<Card className="p-6 border-none shadow-sm bg-card/50 backdrop-blur-sm h-[400px] flex flex-col overflow-visible">
			<div className="flex items-center justify-between mb-6">
				<div className="flex items-center gap-2">
					<div className="p-2 bg-yellow-100 rounded-lg">
						<Trophy className="h-4 w-4 text-yellow-700" />
					</div>
					<div className="flex items-center gap-1.5">
						<h3 className="text-lg font-bold text-foreground">Productos Estrella</h3>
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
											<b>Bruto:</b> Ingreso total según precio de carta.
											<br />
											<b>Neto Est.:</b> Ingreso real tras aplicar la proporción de descuentos y cupones de las órdenes.
											<div className="absolute top-full left-2 border-8 border-transparent border-t-[#1A1A1A]" />
										</div>
									</motion.div>
								)}
							</AnimatePresence>
						</div>
					</div>
				</div>
			</div>

			<div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
				{hasProducts ? (
					<div className="space-y-4">
						{products.map((product, index) => {
							const bruto = Number(product.totalRevenue);
							return (
								<motion.div
									key={product.productName}
									initial={{ opacity: 0, x: -10 }}
									animate={{ opacity: 1, x: 0 }}
									transition={{ delay: index * 0.1 }}
									className="p-4 rounded-xl bg-[#FBF9F4]/50 hover:bg-[#F2EDE3] transition-all duration-300 group"
								>
									<div className="flex items-center justify-between mb-2">
										<div className="flex items-center gap-4">
											<span className="text-sm font-black text-[#5B3C29]/30 italic">0{index + 1}</span>
											<div>
												<p className="text-sm font-bold text-foreground line-clamp-1">{product.productName}</p>
												<p className="text-[10px] font-medium text-muted-foreground uppercase">{product.totalSold} UNIDADES</p>
											</div>
										</div>
										<div className="text-right">
											<p className="text-sm font-black text-foreground">
												S/ {bruto.toLocaleString('en-US', { minimumFractionDigits: 2 })}
											</p>
											<div className="flex items-center justify-end gap-1 text-[9px] font-semibold text-green-600 uppercase">
												<Tag size={10} /> Bruto
											</div>
										</div>
									</div>

									<div className="mt-3 space-y-1">
										<div className="flex justify-between text-[9px] font-bold text-muted-foreground">
											<span>RENDIMIENTO EN CAJA</span>
											<span>~ S/ {(bruto * 0.95).toFixed(2)} NETO</span>
										</div>
										<div className="h-1 w-full bg-[#E5DED0] rounded-full overflow-hidden">
											<motion.div initial={{ width: 0 }} animate={{ width: '95%' }} className="h-full bg-[#5B3C29]" />
										</div>
									</div>
								</motion.div>
							);
						})}
					</div>
				) : (
					/* --- ESTADO VACÍO --- */
					<div className="h-full flex flex-col items-center justify-center text-center px-6">
						<div className="w-16 h-16 bg-[#F2EDE3] rounded-full flex items-center justify-center mb-4">
							<Coffee className="h-8 w-8 text-[#5B3C29]/20" />
						</div>
						<h4 className="text-sm font-bold text-[#5B3C29]">Sin registros aún</h4>
						<p className="text-[11px] text-[#8B6C5B] max-w-[180px] mt-1 italic">
							No hay ventas registradas para los filtros seleccionados.
						</p>
					</div>
				)}
			</div>
		</Card>
	);
};
