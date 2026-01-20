'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShoppingCart, CreditCard, Tag, Trash2, AlertCircle, History, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRecentActivity } from '../../hooks/Dashboard/useRecentActivity';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale/es';

const activityConfig = {
	PAGO_RECIBIDO: { icon: CreditCard, color: 'bg-green-500' },
	NUEVA_ORDEN: { icon: ShoppingCart, color: 'bg-blue-500' },
	CUPON_CREADO: { icon: Tag, color: 'bg-orange-500' },
	CUPON_ELIMINADO: { icon: Trash2, color: 'bg-red-500' },
	CUPON_DESACTIVADO: { icon: AlertCircle, color: 'bg-gray-500' },
};

export const RecentActivity = () => {
	const { data: activities, isLoading } = useRecentActivity();
	const [currentPage, setCurrentPage] = useState(1);
	const itemsPerPage = 5;

	if (isLoading) return <div className="py-10 text-center text-xs text-muted-foreground animate-pulse">Cargando bitácora...</div>;
	if (!activities) return null;

	// Lógica de paginación
	const totalPages = Math.ceil(activities.length / itemsPerPage);
	const startIndex = (currentPage - 1) * itemsPerPage;
	const currentItems = activities.slice(startIndex, startIndex + itemsPerPage);

	return (
		<Card className="p-6 border-none shadow-sm bg-card/50 backdrop-blur-sm font-poppins flex flex-col h-full">
			<div className="flex items-center justify-between mb-6">
				<div className="flex items-center gap-2">
					<div className="p-2 bg-purple-100 rounded-lg">
						<History className="h-4 w-4 text-purple-700" />
					</div>
					<h3 className="text-lg font-bold text-foreground">Actividad Reciente</h3>
				</div>

				{/* Controles de Paginación */}
				<div className="flex items-center gap-2">
					<span className="text-[10px] font-bold text-muted-foreground mr-2">
						Página {currentPage} de {totalPages}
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
						{currentItems.map((activity) => {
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
						})}
					</motion.div>
				</AnimatePresence>
			</div>
		</Card>
	);
};
