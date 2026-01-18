'use client';

import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { FileText, Loader2, Package, ShoppingCart, Sparkles, Users } from 'lucide-react';
import { useState } from 'react';
import { KpiCards } from '../components/Dashboard/KpiCards';
import { useDashboardStats } from '../hooks/Dashboard/useDashboardStats';
import { TopProducts } from '../components/Dashboard/TopProducts';
import { SalesHistoryChart } from '../components/Dashboard/SalesHistoryChart';
import { CategoryAnalysis } from '../components/Dashboard/CategoryAnalysis';
import { TopCustomizations } from '../components/Dashboard/TopCustomizations';
import { RecentActivity } from '../components/Dashboard/RecentActivity';
import { useAISuggestions } from '../hooks/Dashboard/useAISuggestions';
import { AISuggestionsModal } from '../components/Dashboard/AISuggestionsModal';
import { useReportDownload } from '../hooks/Dashboard/useReportDownload';

const containerVariants = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: { staggerChildren: 0.1 },
	},
};

const itemVariants = {
	hidden: { y: 20, opacity: 0 },
	visible: { y: 0, opacity: 1 },
};

export const DashboardContainer = () => {
	const [filters, setFilters] = useState({
		period: 'monthly' as const,
		year: 2026,
		month: 1,
	});
	const [isAIModalOpen, setIsAIModalOpen] = useState(false);

	const { data: statsData, isLoading, isError } = useDashboardStats(filters);

	const { suggestions, refresh, isRefreshing } = useAISuggestions();

	const { downloadReport, isDownloading } = useReportDownload();

	const handleAIConsult = () => {
		if (!suggestions) {
			refresh(undefined, { onSuccess: () => setIsAIModalOpen(true) });
		} else {
			setIsAIModalOpen(true);
		}
	};

	if (isLoading) return <div className="p-20 text-center animate-pulse text-brown-600">Actualizando cifras de Inkari...</div>;

	if (isError || !statsData) return <div className="p-10 text-red-500">Error al conectar con el servidor</div>;

	const { generalStatus, topProducts, salesHistory, categoryAnalysis, topCustomizations } = statsData;

	return (
		<motion.div initial="hidden" animate="visible" variants={containerVariants}>
			{/* Page Title */}
			<div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
				<motion.div variants={itemVariants} className="flex flex-col gap-5">
					{/* Títulos con tipografía refinada */}
					<div className="relative">
						<h2 className="text-4xl font-black text-[#2D1F14] tracking-tighter uppercase leading-none">Dashboard</h2>
						<div className="flex items-center gap-2 mt-2">
							<span className="h-1 w-8 bg-[#B76B39] rounded-full" />
							<p className="text-xs font-semibold text-[#8B6C5B] uppercase tracking-widest opacity-80">
								Vista general de tu negocio
							</p>
						</div>
					</div>

					{/* Botón de Reporte con estilo "Glassmorphism" suave */}
					<div className="flex items-center gap-3">
						<motion.button
							onClick={() => downloadReport(filters)}
							disabled={isDownloading}
							className="group relative flex items-center gap-3 px-5 py-2.5 bg-white/50 backdrop-blur-sm border-2 border-[#E1CEB2] rounded-2xl text-[10px] font-black text-[#5B3C29] uppercase tracking-wider transition-all hover:bg-[#5B3C29] hover:text-white hover:border-[#5B3C29] shadow-sm active:scale-95 disabled:opacity-50 overflow-hidden"
						>
							{/* Efecto de brillo al pasar el mouse */}
							<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />

							{isDownloading ? (
								<Loader2 className="h-4 w-4 animate-spin" />
							) : (
								<div className="p-1 bg-[#F2EDE3] rounded-lg group-hover:bg-white/20 transition-colors">
									<FileText className="h-3.5 w-3.5" />
								</div>
							)}

							<span className="relative">{isDownloading ? 'Generando Reporte...' : 'Descargar Cierre de Caja'}</span>
						</motion.button>

						{/* Indicador visual del total de órdenes en el reporte actual */}
						<div className="hidden sm:flex flex-col">
							<span className="text-[10px] font-bold text-[#B76B39] leading-none">24 ÓRDENES</span>
							<span className="text-[9px] font-medium text-[#8B6C5B]">Lista para exportar</span>
						</div>
					</div>
				</motion.div>

				<motion.button
					variants={itemVariants}
					onClick={handleAIConsult}
					disabled={isRefreshing}
					className="relative group bg-[#1A1A1A] text-white px-6 py-3 rounded-2xl flex items-center gap-3 shadow-2xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 self-start md:self-center"
				>
					{isRefreshing ? (
						<Loader2 className="h-5 w-5 animate-spin text-orange-400" />
					) : (
						<Sparkles className="h-5 w-5 text-orange-400 group-hover:rotate-12 transition-transform" />
					)}
					<div className="text-left">
						<p className="text-[9px] font-black text-orange-400 uppercase tracking-widest leading-none mb-1">Inkari AI</p>
						<p className="text-sm font-bold leading-none">Consultar Estrategia</p>
					</div>
				</motion.button>
			</div>

			{/* Stats Grid */}
			<motion.div variants={containerVariants} className="mb-6">
				<KpiCards {...generalStatus} />
			</motion.div>

			{/* Historial y Productos (Gráfico grande y ranking) */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
				<motion.div variants={itemVariants}>
					<SalesHistoryChart data={salesHistory} />
				</motion.div>
				<motion.div variants={itemVariants}>
					<TopProducts products={topProducts} />
				</motion.div>
			</div>

			{/* Categorías y Personalizaciones (Análisis detallado) */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
				<motion.div variants={itemVariants} className="lg:col-span-2">
					<CategoryAnalysis data={categoryAnalysis} />
				</motion.div>
				<motion.div variants={itemVariants}>
					<TopCustomizations data={topCustomizations} />
				</motion.div>
			</div>

			{/* Recent Activity */}
			<motion.div variants={itemVariants} className="mt-6">
				<RecentActivity />
			</motion.div>
			<AISuggestionsModal
				isOpen={isAIModalOpen}
				onClose={() => setIsAIModalOpen(false)}
				data={suggestions}
				onRefresh={refresh} // Pasamos la mutación
				isRefreshing={isRefreshing} // Pasamos el estado de carga
			/>
		</motion.div>
	);
};
