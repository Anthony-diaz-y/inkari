'use client';

import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { Package, ShoppingCart, Users } from 'lucide-react';
import { useState } from 'react';
import { KpiCards } from '../components/Dashboard/KpiCards';
import { useDashboardStats } from '../hooks/Dashboard/useDashboardStats';
import { TopProducts } from '../components/Dashboard/TopProducts';
import { SalesHistoryChart } from '../components/Dashboard/SalesHistoryChart';
import { CategoryAnalysis } from '../components/Dashboard/CategoryAnalysis';
import { TopCustomizations } from '../components/Dashboard/TopCustomizations';
import { RecentActivity } from '../components/Dashboard/RecentActivity';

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

	const { data: statsData, isLoading, isError } = useDashboardStats(filters);

	if (isLoading) return <div className="p-20 text-center animate-pulse text-brown-600">Actualizando cifras de Inkari...</div>;

	if (isError || !statsData) return <div className="p-10 text-red-500">Error al conectar con el servidor</div>;

	const { generalStatus, topProducts, salesHistory, categoryAnalysis, topCustomizations } = statsData;

	return (
		<motion.div initial="hidden" animate="visible" variants={containerVariants}>
			{/* Page Title */}
			<motion.div variants={itemVariants} className="mb-6">
				<h2 className="text-3xl font-bold text-foreground">Dashboard</h2>
				<p className="text-sm text-muted-foreground mt-1">Vista general de tu negocio</p>
			</motion.div>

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
		</motion.div>
	);
};
