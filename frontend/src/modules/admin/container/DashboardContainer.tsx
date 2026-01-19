'use client';

import { motion } from 'framer-motion';
import { FileText, Loader2, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AISuggestionsModal } from '../components/Dashboard/AISuggestionsModal';
import { CategoryAnalysis } from '../components/Dashboard/CategoryAnalysis';
import { DashboardFilters } from '../components/Dashboard/DashboardFilters';
import { KpiCards } from '../components/Dashboard/KpiCards';
import { RecentActivity } from '../components/Dashboard/RecentActivity';
import { SalesHistoryChart } from '../components/Dashboard/SalesHistoryChart';
import { TopCustomizations } from '../components/Dashboard/TopCustomizations';
import { TopProducts } from '../components/Dashboard/TopProducts';
import { useAISuggestions } from '../hooks/Dashboard/useAISuggestions';
import { useDashboardStats } from '../hooks/Dashboard/useDashboardStats';
import { useReportDownload } from '../hooks/Dashboard/useReportDownload';

const containerVariants = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: {
			staggerChildren: 0.05,
		},
	},
};

const itemVariants = {
	hidden: { y: 20, opacity: 0 },
	visible: { y: 0, opacity: 1 },
};

export const DashboardContainer = () => {
	const [mounted, setMounted] = useState(false);

	const [filters, setFilters] = useState({
		period: 'monthly' as 'weekly' | 'monthly' | 'yearly',
		year: 2026,
		month: 1,
	});

	useEffect(() => {
		setMounted(true);
	}, []);

	const [isAIModalOpen, setIsAIModalOpen] = useState(false);

	const { data: statsData, isLoading, isFetching, isError } = useDashboardStats(filters);
	const { suggestions, refresh, isRefreshing } = useAISuggestions();
	const { downloadReport, isDownloading } = useReportDownload();

	const handleAIConsult = () => {
		if (!suggestions) {
			refresh(undefined, { onSuccess: () => setIsAIModalOpen(true) });
		} else {
			setIsAIModalOpen(true);
		}
	};

	if (!mounted) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Loader2 className="h-10 w-10 animate-spin text-[#B76B39]" />
			</div>
		);
	}

	return (
		<motion.div initial="hidden" animate="visible" variants={containerVariants}>
			{/* Page Title */}
			<div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
				<motion.div variants={itemVariants} className="flex flex-col gap-5">
					<div className="relative">
						<h2 className="text-4xl font-black text-[#2D1F14] tracking-tighter uppercase leading-none">Dashboard</h2>
						<div className="flex items-center gap-2 mt-2">
							<span className="h-1 w-8 bg-[#B76B39] rounded-full" />
							<p className="text-xs font-semibold text-[#8B6C5B] uppercase tracking-widest opacity-80">
								Vista general de tu negocio
							</p>
						</div>
					</div>

					{/* Botón de Reporte */}
					<div className="flex items-center gap-3">
						<motion.button
							onClick={() => downloadReport(filters)}
							disabled={isDownloading}
							className="group relative flex items-center gap-3 px-5 py-2.5 bg-white/50 backdrop-blur-sm border-2 border-[#E1CEB2] rounded-2xl text-[10px] font-black text-[#5B3C29] uppercase tracking-wider transition-all hover:bg-[#5B3C29] hover:text-white hover:border-[#5B3C29] shadow-sm active:scale-95 disabled:opacity-50 overflow-hidden"
						>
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

						<div className="hidden sm:flex flex-col">
							<span className="text-[10px] font-bold text-[#B76B39] leading-none">
								{statsData?.generalStatus?.orders?.value || 0} ÓRDENES
							</span>
							<span className="text-[9px] font-medium text-[#8B6C5B]">Rango seleccionado</span>
						</div>
					</div>
				</motion.div>

				<div className="flex items-center gap-4">
					{isLoading && <Loader2 className="animate-spin text-[#B76B39] h-5 w-5" />}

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
			</div>

			{/* BARRA DE FILTROS */}
			<DashboardFilters filters={filters} setFilters={(newFilters) => setFilters({ ...newFilters })} />

			{/* Manejo de estados de carga y error sin desmontar el contenedor principal */}
			<div className="relative min-h-[400px]">
				{isFetching && !isLoading && (
					<div className="absolute top-0 right-0 p-4 z-20">
						<Loader2 className="h-6 w-6 animate-spin text-[#B76B39]" />
					</div>
				)}
				{isError && !statsData ? (
					<div className="p-20 text-center text-red-500 font-bold bg-red-50 rounded-3xl border border-red-100">
						Error al conectar con el servidor. Verifica tu conexión.
					</div>
				) : !statsData && isLoading ? (
					<div className="p-20 text-center animate-pulse text-[#5B3C29] font-medium italic">Actualizando cifras de Inkari...</div>
				) : (
					<motion.div
						initial="hidden"
						animate="visible"
						variants={containerVariants}
						transition={{ duration: 0.3 }}
						style={{ opacity: isLoading && !statsData ? 0 : 1 }}
					>
						{/* Solo renderizamos si statsData existe */}
						{statsData ? (
							<>
								<motion.div variants={itemVariants} className="mb-6">
									<KpiCards {...(statsData.generalStatus || {})} />
								</motion.div>

								<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
									<motion.div variants={itemVariants}>
										<SalesHistoryChart data={statsData.salesHistory || []} period={filters.period} />
									</motion.div>
									<motion.div variants={itemVariants}>
										<TopProducts products={statsData.topProducts || []} />
									</motion.div>
								</div>

								<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
									<motion.div variants={itemVariants} className="lg:col-span-2">
										<CategoryAnalysis data={statsData.categoryAnalysis || []} />
									</motion.div>
									<motion.div variants={itemVariants}>
										<TopCustomizations data={statsData.topCustomizations || []} />
									</motion.div>
								</div>
							</>
						) : (
							// Solo mostramos el skeleton si es la carga inicial
							isLoading && (
								<div className="p-20 text-center animate-pulse text-[#5B3C29] font-medium italic">
									Cargando Dashboard de Inkari...
								</div>
							)
						)}
					</motion.div>
				)}
			</div>

			{/* Recent Activity */}
			<motion.div variants={itemVariants} className="mt-6">
				<RecentActivity />
			</motion.div>

			<AISuggestionsModal
				isOpen={isAIModalOpen}
				onClose={() => setIsAIModalOpen(false)}
				data={suggestions}
				onRefresh={refresh}
				isRefreshing={isRefreshing}
			/>
		</motion.div>
	);
};
