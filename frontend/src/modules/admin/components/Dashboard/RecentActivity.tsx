'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { History, ChevronLeft, ChevronRight, HelpCircle, Coffee } from 'lucide-react';
import { useRecentActivity } from '../../hooks/Dashboard/useRecentActivity';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale/es';
import { activityConfig } from '../../constants/activity.constants';

export const RecentActivity = () => {
	const { data: activities, isLoading } = useRecentActivity();
	const [currentPage, setCurrentPage] = useState(1);
	const [showInfo, setShowInfo] = useState(false);
	const itemsPerPage = 5;

	if (isLoading) return <div className="py-10 text-center text-xs text-muted-foreground animate-pulse">Cargando bitácora...</div>;
	if (!activities) return null;

	const totalPages = Math.ceil(activities.length / itemsPerPage);
	const startIndex = (currentPage - 1) * itemsPerPage;
	const currentItems = activities.slice(startIndex, startIndex + itemsPerPage);

	return (
		<Card className="p-6 border-none shadow-sm bg-card/50 backdrop-blur-sm font-poppins flex flex-col h-full overflow-visible">
			<div className="flex items-center justify-between mb-6">
				<div className="flex items-center gap-2">
					<div className="p-2 bg-purple-100 rounded-lg">
						<History className="h-4 w-4 text-purple-700" />
					</div>
					<div className="flex items-center gap-1.5">
						<h3 className="text-lg font-bold text-foreground">Actividad Reciente</h3>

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
											<b>Bitácora en tiempo real:</b> Registra eventos clave como creación de productos, uso de cupones y cambios
											en el sistema.
											<br />
											<b>Responsable:</b> Indica quién realizó la acción (Admin o el sistema automático Inkari Bot).
											<div className="absolute top-full left-2 border-8 border-transparent border-t-[#1A1A1A]" />
										</div>
									</motion.div>
								)}
							</AnimatePresence>
						</div>
					</div>
				</div>

				{/* Controles de Paginación */}
				<div className="flex items-center gap-2">
					<span className="text-[10px] font-bold text-muted-foreground mr-2">
						Pág {currentPage} / {totalPages}
					</span>
					<Button
						variant="outline"
						size="icon"
						className="h-7 w-7 rounded-md border-[#E1CEB2]"
						onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
						disabled={currentPage === 1}
					>
						<ChevronLeft size={14} />
					</Button>
					<Button
						variant="outline"
						size="icon"
						className="h-7 w-7 rounded-md border-[#E1CEB2]"
						onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
						disabled={currentPage === totalPages}
					>
						<ChevronRight size={14} />
					</Button>
				</div>
			</div>

			<div className="space-y-4 flex-1">
				<AnimatePresence mode="wait">
					<motion.div
						key={currentPage}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -10 }}
						transition={{ duration: 0.2 }}
						className="space-y-4"
					>
						{currentItems.length > 0 ? (
							currentItems.map((activity) => {
								const config = activityConfig[activity.type] || activityConfig.CUPON_DESACTIVADO;
								const Icon = config.icon;
								const isSystem = !activity.userId || activity.user?.role === 'system' || activity.user?.role === 'admin_system';
								const userName = activity.user?.name || 'Inkari Bot';

								return (
									<div
										key={activity.id}
										className="flex items-center gap-4 p-4 bg-[#FBF9F4] rounded-xl hover:bg-[#F2EDE3] transition-all group"
									>
										<div className={`p-2.5 ${config.color} rounded-lg shadow-sm group-hover:scale-110 transition-transform`}>
											<Icon className="h-4 w-4 text-white" />
										</div>

										<div className="flex-1 min-w-0">
											<div className="flex justify-between items-start gap-2">
												<p className="text-sm font-bold text-foreground leading-tight truncate">{activity.description}</p>
												<span
													className={`text-[9px] font-black px-2 py-0.5 rounded uppercase shrink-0 ${
														isSystem ? 'bg-zinc-800 text-zinc-100' : 'bg-[#E1CEB2]/30 text-[#5B3C29]'
													}`}
												>
													{userName}
												</span>
											</div>
											<p className="text-[10px] text-muted-foreground mt-1 font-medium italic">
												{formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true, locale: es })}
											</p>
										</div>
									</div>
								);
							})
						) : (
							<div className="h-40 flex flex-col items-center justify-center text-center">
								<Coffee className="h-10 w-10 text-muted-foreground/20 mb-2" />
								<p className="text-xs text-muted-foreground italic">No hay actividad reciente</p>
							</div>
						)}
					</motion.div>
				</AnimatePresence>
			</div>
		</Card>
	);
};
