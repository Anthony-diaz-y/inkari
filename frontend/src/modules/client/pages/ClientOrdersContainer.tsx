'use client';

import { motion } from 'framer-motion';
import { useClientOrders } from '../hooks/useClientOrders';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ShoppingBag, Calendar, MapPin, ChevronRight, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { es, se } from 'date-fns/locale';
import { cn } from '@/shared/lib/utils';
import Image from 'next/image';
import { useState } from 'react';
import { ClientOrder } from '../types/client-order.types';
import { ClientOrderDetailDialog } from '../components/ClientOrderDetailDialog';

export const ClientOrdersContainer = () => {
	const [selectedOrder, setSelectedOrder] = useState<ClientOrder | null>(null);
	const [isDetailOpen, setIsDetailOpen] = useState(false);

	const { data: orders, isLoading } = useClientOrders();

	const handleOpenDetail = (order: ClientOrder) => {
		setSelectedOrder(order);
		setIsDetailOpen(true);
	};

	const getStatusInfo = (status: string) => {
		const configs: Record<string, { label: string; className: string }> = {
			pagado: { label: 'Confirmado', className: 'bg-green-100 text-green-700 border-green-200' },
			reembolsado: { label: 'Reembolsado', className: 'bg-gray-100 text-gray-600 border-gray-200' },
			error_stock: { label: 'Agotado', className: 'bg-red-100 text-red-700 border-red-200' },
			pendiente: { label: 'Pendiente', className: 'bg-amber-100 text-amber-700 border-amber-200' },
		};
		return configs[status] || { label: status, className: 'bg-gray-100' };
	};

	if (isLoading) {
		return (
			<div className="flex flex-col items-center justify-center py-20 gap-4">
				<Loader2 className="h-10 w-10 animate-spin text-[#5B3C29]" />
				<p className="text-[#857162] font-medium">Cargando tus pedidos...</p>
			</div>
		);
	}

	return (
		<div className="max-w-4xl mx-auto px-4 py-8">
			<header className="mb-8">
				<h1 className="text-3xl font-bold text-[#342419]">Mis Pedidos</h1>
				<p className="text-[#857162]">Revisa el historial de tus compras en Inkari</p>
			</header>

			<div className="space-y-4">
				{orders?.map((order, index) => {
					const status = getStatusInfo(order.status);

					return (
						<motion.div
							key={order.id}
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: index * 0.05 }}
							onClick={() => handleOpenDetail(order)}
						>
							<Card className="p-5 border-[#e1ceb2] hover:shadow-md transition-shadow cursor-pointer group">
								<div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
									{/* Info Principal */}
									<div className="flex gap-4">
										<div className="h-16 w-16 rounded-xl bg-[#F2EDE3] flex items-center justify-center border border-[#e1ceb2] shrink-0 overflow-hidden">
											{order.items[0]?.product.image ? (
												<Image
													src={order.items[0].product.image}
													alt="Producto"
													width={64}
													height={64}
													className="object-cover h-full w-full"
												/>
											) : (
												<ShoppingBag className="text-[#b76b39]" />
											)}
										</div>

										<div className="space-y-1">
											<div className="flex items-center gap-2">
												<span className="font-bold text-[#5E3E2B]">{order.orderNumber}</span>
												<Badge variant="outline" className={cn('text-[10px] uppercase font-bold px-2 py-0', status.className)}>
													{status.label}
												</Badge>
											</div>
											<p className="text-sm text-[#857162] flex items-center gap-1">
												<Calendar className="h-3.5 w-3.5" />
												{format(new Date(order.createdAt), "d 'de' MMMM, yyyy", { locale: es })}
											</p>
											<p className="text-xs text-[#857162] flex items-center gap-1 line-clamp-1">
												<MapPin className="h-3.5 w-3.5" />
												{order.deliveryAddress}
											</p>
										</div>
									</div>

									{/* Resumen de Pago y Acciones */}
									<div className="flex items-center justify-between md:flex-col md:items-end md:justify-center gap-2 border-t md:border-t-0 pt-4 md:pt-0">
										<div className="text-right">
											<p className="text-xs text-[#857162] uppercase font-bold tracking-wider">Total</p>
											<p className="text-xl font-black text-[#342419]">S/ {Number(order.total).toFixed(2)}</p>
										</div>
										<div className="flex items-center text-[#b76b39] font-bold text-sm group-hover:translate-x-1 transition-transform">
											Ver detalle <ChevronRight className="h-4 w-4" />
										</div>
									</div>
								</div>

								{/* Resumen de items (Miniatura) */}
								<div className="mt-4 pt-4 border-t border-[#f2ede3] flex items-center gap-2 overflow-x-auto">
									<span className="text-[10px] font-bold text-[#857162] uppercase shrink-0">Incluye:</span>
									{order.items.map((item, i) => (
										<span
											key={i}
											className="text-xs bg-[#FBF9F4] px-2 py-1 rounded-md border border-[#e1ceb2]/50 whitespace-nowrap"
										>
											{item.quantity}x {item.productName}
										</span>
									))}
								</div>
							</Card>
						</motion.div>
					);
				})}
			</div>
			<ClientOrderDetailDialog onOpenChange={setIsDetailOpen} open={isDetailOpen} order={selectedOrder} />
		</div>
	);
};
