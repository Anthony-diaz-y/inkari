'use client';

import { AnimatePresence, motion } from 'framer-motion';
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
// import { useReportDownload } from '../hooks/Dashboard/useReportDownload';
import { DashboardSkeleton } from '../components/Skeletons/DashboardSkeleton';
import { TopBarProgress } from '../components/Dashboard/TopBarProgress';
import { InkariLoading } from '@/shared/ui/InkariLoading';
import { useReportDownload } from '../hooks/useReportDownload';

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
		period: 'general' as 'weekly' | 'monthly' | 'yearly' | 'general',
		year: new Date().getFullYear(),
		month: new Date().getMonth() + 1,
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

	// CARGA DE HIDRATACIÓN (PANTALLA COMPLETA)
	if (!mounted) {
		return (
			<div className="p-8">
				<DashboardSkeleton />
			</div>
		);
	}

	return (
		<motion.div initial="hidden" animate="visible" variants={containerVariants}>
			{/* Page Title & Header Section */}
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

					<div className="flex items-center gap-3">
						<motion.button
							onClick={() => downloadReport(filters)}
							disabled={isDownloading}
							className="group relative flex items-center gap-3 px-5 py-2.5 bg-white/50 backdrop-blur-sm border-2 border-[#E1CEB2] rounded-2xl text-[10px] font-black text-[#5B3C29] uppercase tracking-wider transition-all hover:bg-[#5B3C29] hover:text-white hover:border-[#5B3C29] shadow-sm active:scale-95 disabled:opacity-50 overflow-hidden"
						>
							{isDownloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
							<span>{isDownloading ? 'Generando Reporte...' : 'Descargar Reporte'}</span>
						</motion.button>
						<div className="hidden sm:flex flex-col">
							<span className="text-[10px] font-bold text-[#B76B39] leading-none">
								{statsData?.generalStatus?.orders?.value || 0} ÓRDENES
							</span>
							<span className="text-[9px] font-medium text-[#8B6C5B]">Rango seleccionado</span>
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
						<Sparkles className="h-5 w-5 text-orange-400" />
					)}
					<div className="text-left">
						<p className="text-[9px] font-black text-orange-400 uppercase tracking-widest leading-none mb-1">Inkari AI</p>
						<p className="text-sm font-bold leading-none">Consultar Estrategia</p>
					</div>
				</motion.button>
			</div>

			<DashboardFilters filters={filters} setFilters={setFilters} />

			{/* ÁREA DE CONTENIDO DINÁMICO */}
			<div className="relative min-h-[500px] mt-8">
				{/* Progreso sutil si solo estamos actualizando datos existentes */}
				{isFetching && !isLoading && <TopBarProgress />}

				<AnimatePresence mode="wait">
					{isLoading && !statsData ? (
						/* ESTADO DE CARGA: SKELETON + OVERLAY SUTIL */
						<motion.div key="loading-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
							<DashboardSkeleton hideHeader={true} />
							{/* Overlay central para la taza de café sin romper el layout */}
							<div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FBF9F4]/40 backdrop-blur-[2px] rounded-[3rem] z-10">
								<InkariLoading />
							</div>
						</motion.div>
					) : isError ? (
						<motion.div
							key="error-state"
							className="p-20 text-center text-red-500 font-bold bg-red-50 rounded-3xl border border-red-100"
						>
							Error al conectar con el servidor. Verifica tu conexión.
						</motion.div>
					) : (
						/* DATOS */
						<motion.div
							key="data-state"
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4 }}
						>
							{statsData && (
								<>
									<KpiCards {...(statsData.generalStatus || {})} />
									<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-6">
										<SalesHistoryChart data={statsData.salesHistory || []} period={filters.period} />
										<TopProducts products={statsData.topProducts || []} />
									</div>
									<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
										<div className="lg:col-span-2">
											<CategoryAnalysis data={statsData.categoryAnalysis || []} />
										</div>
										<TopCustomizations data={statsData.topCustomizations || []} />
									</div>
								</>
							)}
						</motion.div>
					)}
				</AnimatePresence>
			</div>

			<RecentActivity />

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
