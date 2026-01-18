'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Sparkles, Target, Ticket, Coffee, Clock, CheckCircle2, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

interface AISuggestionsModalProps {
	isOpen: boolean;
	onClose: () => void;
	onRefresh: () => void;
	isRefreshing: boolean;
	data: {
		suggestions: {
			resumen: string;
			estrategias: string[];
			comboSugerido: { nombre: string; items: string; razon: string };
			cuponMarketing: { codigo: string; descripcion: string; objetivo: string };
		};
		createdAt: string;
		source: string;
	} | null;
}

export const AISuggestionsModal = ({ isOpen, onClose, onRefresh, isRefreshing, data }: AISuggestionsModalProps) => {
	if (!data) return null;
	const { suggestions, createdAt, source } = data;

	// Función para limpiar los asteriscos de negrita que a veces manda la IA
	const cleanText = (text: string) => text.replace(/\*\*/g, '');

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-3xl bg-[#FBF9F4] border-none font-poppins p-0 overflow-hidden shadow-2xl">
				{/* Banner Superior */}
				<div className="bg-[#5B3C29] p-6 text-white relative">
					<div className="absolute top-0 right-0 p-8 opacity-10">
						<Sparkles size={120} />
					</div>

					<div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
						<div className="flex items-center gap-3">
							<div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
								<Sparkles className={`h-6 w-6 text-orange-400 ${isRefreshing ? 'animate-pulse' : ''}`} />
							</div>
							<div>
								<DialogTitle className="text-2xl font-black tracking-tight">Inkari AI Insights</DialogTitle>
								<div className="flex items-center gap-2 mt-1">
									<span
										className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
											source === 'gemini' || source === 'gemini_forced'
												? 'bg-green-500/20 text-green-300'
												: 'bg-blue-500/20 text-blue-300'
										}`}
									>
										<Clock size={10} />
										{source === 'cache' ? 'Análisis desde Memoria' : 'Análisis en Vivo'}
									</span>
									<span className="text-[10px] text-white/50 font-medium">
										{formatDistanceToNow(new Date(createdAt), { addSuffix: true, locale: es })}
									</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
					{/* Resumen Ejecutivo */}
					<section>
						<DialogDescription className="text-[#5B3C29] text-base font-medium leading-relaxed italic bg-white p-4 rounded-2xl border-l-4 border-orange-400 shadow-sm">
							"{suggestions.resumen}"
						</DialogDescription>
					</section>

					{/* Plan de Acción */}
					<section className="space-y-4">
						<h4 className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-[#8B6C5B]">
							<Target size={16} className="text-orange-500" /> Plan de Acción Estratégico
						</h4>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
							{suggestions.estrategias.map((est, i) => (
								<motion.div
									initial={{ opacity: 0, y: 10 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: i * 0.1 }}
									key={i}
									className="p-4 bg-white rounded-2xl border border-[#E1CEB2] shadow-sm hover:shadow-md transition-shadow"
								>
									<div className="h-6 w-6 bg-[#F2EDE3] rounded-full flex items-center justify-center mb-3">
										<CheckCircle2 size={14} className="text-[#5B3C29]" />
									</div>
									<p className="text-xs font-bold leading-relaxed text-[#2D1F14]">{cleanText(est)}</p>
								</motion.div>
							))}
						</div>
					</section>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* Combo Estrella */}
						<section className="p-5 bg-[#F2EDE3] rounded-3xl border-2 border-dashed border-[#B76B39]/30 space-y-3">
							<h4 className="flex items-center gap-2 text-xs font-black uppercase text-[#B76B39]">
								<Coffee size={16} /> Combo Sugerido
							</h4>
							<div className="space-y-1">
								<p className="text-lg font-black text-[#5B3C29]">{suggestions.comboSugerido.nombre}</p>
								<p className="text-xs font-bold text-[#8B6C5B] leading-snug">{suggestions.comboSugerido.items}</p>
							</div>
							<p className="text-[10px] text-[#5B3C29]/70 font-medium leading-normal bg-white/50 p-2 rounded-lg">
								<strong>¿Por qué funciona?</strong> {suggestions.comboSugerido.razon}
							</p>
						</section>

						{/* Cupón */}
						<section className="p-5 bg-[#1A1A1A] rounded-3xl text-white space-y-3 relative overflow-hidden">
							<div className="absolute -bottom-4 -right-4 opacity-10 rotate-12">
								<Ticket size={100} />
							</div>
							<h4 className="flex items-center gap-2 text-xs font-black uppercase text-orange-400">
								<Ticket size={16} /> Activador de Ventas
							</h4>
							<div className="space-y-2 relative z-10">
								<div className="inline-block px-4 py-1.5 bg-orange-400 text-[#1A1A1A] font-black rounded-lg text-lg tracking-tighter">
									{suggestions.cuponMarketing.codigo}
								</div>
								<p className="text-sm font-bold leading-snug">{suggestions.cuponMarketing.descripcion}</p>
								<p className="text-[10px] text-zinc-400 font-medium italic">{suggestions.cuponMarketing.objetivo}</p>
							</div>
						</section>
					</div>
					<section className="mt-4 p-4 rounded-2xl border border-orange-200 bg-orange-50/50 flex items-start gap-3">
						<div className="p-2 bg-orange-100 rounded-full shrink-0">
							<Zap size={14} className="text-orange-600" />
						</div>
						<div>
							<p className="text-[11px] font-bold text-orange-800 uppercase tracking-tight">Zona de Re-análisis</p>
							<p className="text-[10px] text-orange-700/80 leading-tight mt-0.5">
								Forzar una nueva sugerencia consumirá créditos de Gemini y analizará los datos más recientes de los últimos
								minutos, ignorando el caché de 24 horas.
							</p>
						</div>
					</section>
				</div>

				<div className="p-6 bg-white border-t border-[#F2EDE3] flex flex-col sm:flex-row items-center justify-between gap-4">
					<button
						onClick={onRefresh}
						disabled={isRefreshing}
						className="flex items-center gap-2 text-[11px] font-bold text-[#8B6C5B] hover:text-[#5B3C29] transition-colors disabled:opacity-50"
					>
						{isRefreshing ? (
							<span className="flex items-center gap-2">
								<Clock className="animate-spin" size={14} /> PROCESANDO NUEVA DATA...
							</span>
						) : (
							<span className="flex items-center gap-2">
								<Zap size={14} /> FORZAR NUEVO ANÁLISIS
							</span>
						)}
					</button>

					<div className="flex items-center gap-3 w-full sm:w-auto">
						<button
							onClick={onClose}
							className="flex-1 sm:flex-none px-8 py-3 bg-[#5B3C29] text-white font-black text-xs rounded-full hover:bg-[#2D1F14] hover:scale-105 transition-all shadow-lg active:scale-95"
						>
							APLICAR ESTRATEGIAS
						</button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
};
