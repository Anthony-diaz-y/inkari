'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { OrderDetailDialog } from '../components/Order/OrderDetailDialog';
import { OrdersTable } from '../components/Order/OrdersTable';
import { OrderStats } from '../components/Order/OrderStats';
import { useOrdersAdmin } from '../hooks/Order/useOrdersAdmin';
import { Order } from '../types/order.types';
import { Button } from '@/components/ui/button';

// Variantes de animación para los contenedores principales
const containerVariants = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: {
			staggerChildren: 0.05,
		},
	},
};

const tableVariants = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: { staggerChildren: 0.05 },
	},
};

export const OrdersAdminContainer = () => {
	const [page, setPage] = useState(1);
	const [statusFilter, setStatusFilter] = useState('all');

	const { orders, loading, pagination, refundOrder, isRefunding, isRestocking, restockOrder, stats } = useOrdersAdmin(
		page,
		statusFilter,
	);

	const [searchQuery, setSearchQuery] = useState('');
	const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
	const [isDetailOpen, setIsDetailOpen] = useState(false);

	const handleStatusChange = (value: string) => {
		setStatusFilter(value);
		setPage(1);
	};

	const filteredOrders = orders.filter((o: Order) => {
		const query = searchQuery.toLowerCase();
		return (
			o.orderNumber.toLowerCase().includes(query) ||
			o.user?.name.toLowerCase().includes(query) ||
			o.user?.email.toLowerCase().includes(query) ||
			o.user?.phone?.includes(query)
		);
	});

	return (
		<motion.div initial="hidden" animate="visible" variants={containerVariants}>
			<div className="mb-6">
				<h2 className="text-3xl font-bold">Órdenes</h2>
				<p className="text-sm text-muted-foreground mt-1">Gestión administrativa de pedidos</p>
			</div>

			<motion.div variants={containerVariants}>
				<Card className="p-6 mb-6 border-[#e1ceb2] shadow-sm">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1 relative">
							<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
							<Input
								placeholder="Buscar por # de orden o cliente..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="pl-10 bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] transition-all duration-300"
							/>
						</div>

						<Select value={statusFilter} onValueChange={handleStatusChange}>
							<SelectTrigger className="w-full md:w-[200px] bg-[#FBF9F4] border-[#e1ceb2]">
								<SelectValue placeholder="Estado de orden" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">Todos los estados</SelectItem>
								<SelectItem value="pendiente">Pendientes</SelectItem>
								<SelectItem value="pagado">Pagados</SelectItem>
								<SelectItem value="reembolsado">Reembolsados</SelectItem>
								<SelectItem value="error_stock">Sin Stock</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<OrderStats stats={stats} />
				</Card>
			</motion.div>

			<Card className="overflow-hidden border-[#e1ceb2] shadow-md relative">
				<AnimatePresence mode="wait">
					{loading ? (
						<motion.div
							key="loader"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							className="py-32 flex flex-col items-center justify-center gap-4 bg-[#FBF9F4]/50"
						>
							<Loader2 className="h-10 w-10 animate-spin text-[#5D4032]" />
							<p className="text-[#5D4032] font-medium animate-pulse">Sincronizando con Inkari...</p>
						</motion.div>
					) : (
						<motion.div key="table" initial="hidden" animate="visible" variants={tableVariants}>
							<OrdersTable
								orders={filteredOrders}
								onOpenDetail={(order) => {
									setSelectedOrder(order);
									setIsDetailOpen(true);
								}}
							/>

							<div className="p-4 bg-[#FBF9F4] border-t border-[#e1ceb2] flex items-center justify-between">
								<span className="text-sm text-[#857162]">
									Página <b>{pagination.currentPage}</b> de <b>{pagination.totalPages}</b>
								</span>

								<div className="flex gap-2">
									<Button
										variant="outline"
										size="sm"
										disabled={page === 1 || loading}
										onClick={() => setPage((p) => p - 1)}
										className="border-[#e1ceb2] text-[#5E3E2B] hover:bg-primary cursor-pointer"
									>
										Anterior
									</Button>
									<Button
										variant="outline"
										size="sm"
										disabled={page === pagination.totalPages || loading}
										onClick={() => setPage((p) => p + 1)}
										className="border-[#e1ceb2] text-[#5E3E2B] hover:bg-primary cursor-pointer"
									>
										Siguiente
									</Button>
								</div>
							</div>
						</motion.div>
					)}
				</AnimatePresence>
			</Card>

			<OrderDetailDialog
				open={isDetailOpen}
				onOpenChange={setIsDetailOpen}
				order={selectedOrder}
				onRefund={refundOrder}
				isRefunding={isRefunding}
				onRestock={restockOrder}
				isRestocking={isRestocking}
			/>
		</motion.div>
	);
};
