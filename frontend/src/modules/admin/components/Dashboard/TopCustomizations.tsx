'use client';

import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Sparkles, Plus } from 'lucide-react';

interface CustomizationData {
	name: string;
	count: number;
	revenue: number;
}

interface TopCustomizationsProps {
	data: CustomizationData[];
}

export const TopCustomizations = ({ data }: TopCustomizationsProps) => {
	return (
		<Card className="p-6 border-none shadow-sm bg-card/50 backdrop-blur-sm h-full font-poppins relative overflow-hidden">
			{/* Icono decorativo sutil en el fondo */}
			<Plus className="absolute -top-2 -right-2 h-16 w-16 text-[#5B3C29] opacity-[0.03] rotate-12" />

			<div className="mb-6">
				<div className="flex items-center gap-2">
					<Sparkles className="h-4 w-4 text-[#B76B39]" />
					<h3 className="text-lg font-bold text-foreground">Extras Favoritos</h3>
				</div>
				<p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Complementos más pedidos</p>
			</div>

			{data.length > 0 ? (
				<div className="space-y-3">
					{data.map((item, i) => (
						<motion.div
							key={item.name}
							initial={{ opacity: 0, x: 10 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ delay: i * 0.1 }}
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
					))}
				</div>
			) : (
				<div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-[#F2EDE3] rounded-xl">
					<Plus className="h-8 w-8 text-muted-foreground/20 mb-2" />
					<p className="text-xs text-muted-foreground italic font-medium">No hay registros aún</p>
				</div>
			)}
		</Card>
	);
};
