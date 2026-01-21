'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/shared/lib/utils';
import { AlertCircle, Info, Loader2, MapPin, Phone, Receipt, RefreshCw, ShoppingBag, Undo2, User } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { OrderItem } from '../../types/order.types';

interface Props {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	order: any;
	onRefund: (variables: { orderId: number; reason: string }) => Promise<any>;
	isRefunding: boolean;
	onRestock: (orderId: number) => Promise<any>;
	isRestocking: boolean;
}

export const OrderDetailDialog = ({ open, onOpenChange, order, onRefund, isRefunding, onRestock, isRestocking }: Props) => {
	const [refundReason, setRefundReason] = useState('');
	const [showRefundConfirm, setShowRefundConfirm] = useState(false);

	if (!order) return null;

	const handleRefundSubmit = async () => {
		if (!refundReason.trim()) return;

		await onRefund({
			orderId: order.id,
			reason: refundReason,
		});

		setShowRefundConfirm(false);
		setRefundReason('');
		onOpenChange(false);
	};

	const handleRestockSubmit = async () => {
		await onRestock(order.id);
		onOpenChange(false); // Cerramos tras éxito
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-2xl bg-card max-h-[90vh] overflow-y-auto custom-scrollbar">
				<DialogHeader className="border-b border-[#e1ceb2] pb-4">
					<div className="flex justify-between items-center pr-6">
						<DialogTitle className="text-2xl font-bold text-[#5E3E2B] flex items-center gap-2">
							<Receipt className="h-6 w-6 text-[#b76b39]" />
							Orden {order.orderNumber}
						</DialogTitle>
						<Badge
							className={cn(
								'capitalize px-3 py-1',
								order.status === 'pagado' ? 'bg-green-400 text-white' : 'bg-amber-100 text-amber-700',
							)}
						>
							{order.status}
						</Badge>
					</div>
				</DialogHeader>

				<div className="py-6 space-y-6">
					{/* Información del Cliente */}
					<div className="grid grid-cols-2 gap-6">
						<div className="space-y-3">
							<h4 className="text-sm font-bold text-[#857162] uppercase tracking-wider flex items-center gap-2">
								<User className="h-4 w-4" /> Cliente
							</h4>
							<div className="bg-[#FBF9F4] p-3 rounded-lg border border-[#e1ceb2]/50 h-[74px]">
								<p className="font-bold text-[#342419]">{order.user?.name}</p>
								<p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
									<Phone className="h-3 w-3" /> {order.user?.phone}
								</p>
							</div>
						</div>
						<div className="space-y-3">
							<h4 className="text-sm font-bold text-[#857162] uppercase tracking-wider flex items-center gap-2">
								<MapPin className="h-4 w-4" /> Entrega
							</h4>
							<div className="bg-[#FBF9F4] p-3 rounded-lg border border-[#e1ceb2]/50 h-[74px]">
								<p className="text-sm text-[#342419] leading-tight">{order.deliveryAddress}</p>
							</div>
						</div>
					</div>

					{/* Detalles del Pedido */}
					<div className="space-y-3">
						<h4 className="text-sm font-bold text-[#857162] uppercase tracking-wider flex items-center gap-2">
							<ShoppingBag className="h-4 w-4" /> Productos
						</h4>
						<div className="border border-[#e1ceb2] rounded-xl overflow-hidden bg-white">
							{order.items.map((item: OrderItem, idx: number) => (
								<div
									key={idx}
									className={cn(
										'p-4 flex justify-between items-start',
										idx !== order.items.length - 1 && 'border-b border-[#e1ceb2]/30',
									)}
								>
									<div className="flex gap-3">
										<div className="h-12 w-12 bg-[#F2EDE3] rounded-lg flex items-center justify-center border border-[#e1ceb2]">
											<Image
												src={item.product.image}
												alt={item.productName}
												width={1000}
												height={1000}
												className="h-12 w-12 rounded-lg object-cover border border-[#e1ceb2]"
											/>
										</div>
										<div>
											<p className="font-bold text-[#5E3E2B]">
												{item.productName} <span className="text-[#b76b39]">x{item.quantity}</span>
											</p>
											<p className="text-xs text-muted-foreground">Tamaño: {item.sizeName}</p>
											{/* Personalizaciones */}
											{item.customizations && item.customizations.length > 0 && (
												<div className="flex flex-wrap gap-1 mt-1">
													{item.customizations.map((cust, cIdx) => (
														<Badge
															key={cIdx}
															variant="outline"
															className="text-[10px] py-0 px-1.5 border-[#e1ceb2] text-[#857162] bg-[#FBF9F4]"
														>
															+ {cust.optionName} (S/ {Number(cust.price).toFixed(2)})
														</Badge>
													))}
												</div>
											)}
										</div>
									</div>
									<p className="font-bold text-[#342419]">S/ {Number(item.subtotal).toFixed(2)}</p>
								</div>
							))}
							<div className="bg-[#F2EDE3]/50 p-4 border-t border-[#e1ceb2]">
								<div className="flex justify-between items-center font-bold text-lg text-[#5E3E2B]">
									<span>Total Pagado</span>
									<span>S/ {Number(order.total).toFixed(2)}</span>
								</div>
							</div>
						</div>
					</div>

					{/* Notas del Cliente */}
					{order.notes && (
						<div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 flex gap-3">
							<Info className="h-5 w-5 text-blue-600 shrink-0" />
							<div>
								<p className="text-xs font-bold text-blue-800 uppercase">Notas del pedido:</p>
								<p className="text-sm text-blue-900 mt-1">{order.notes}</p>
							</div>
						</div>
					)}
					{/* SECCIÓN DE ERROR DE STOCK */}
					{order.status === 'error_stock' && (
						<div className="bg-red-50 p-5 rounded-xl border border-red-100 space-y-4 shadow-sm animate-in fade-in zoom-in-95 duration-300">
							<div className="flex gap-3">
								<AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
								<div>
									<p className="text-sm font-bold text-red-800">Problema de Inventario detectado</p>
									<p className="text-xs text-red-700 mt-0.5">
										Esta orden no pudo completarse por falta de stock. Elige una acción manual:
									</p>
								</div>
							</div>
							<div className="flex gap-3">
								<Button
									className="flex-1 bg-[#5E3E2B] hover:bg-[#342419] h-10 gap-2 shadow-sm cursor-pointer"
									onClick={handleRestockSubmit}
									disabled={isRestocking || isRefunding}
								>
									{isRestocking ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
									Reponer y Procesar
								</Button>
								<Button
									variant="outline"
									className="flex-1 border-red-200 text-red-600 hover:bg-red-900 h-10 gap-2 shadow-sm cursor-pointer"
									onClick={() => setShowRefundConfirm(true)}
									disabled={isRestocking || isRefunding}
								>
									<Undo2 className="h-4 w-4" />
									Reembolsar
								</Button>
							</div>
						</div>
					)}

					{/* SECCIÓN DE REEMBOLSO */}
					{order.status === 'pagado' && (
						<div className="mt-8 pt-6 border-t border-dashed border-[#e1ceb2]">
							{!showRefundConfirm ? (
								<Button
									onClick={() => setShowRefundConfirm(true)}
									variant="outline"
									className="w-full border-red-200 text-red-600 hover:bg-red-900 hover:border-red-300 gap-2 cursor-pointer"
								>
									<Undo2 className="h-4 w-4" /> Solicitar Reembolso
								</Button>
							) : (
								<div className="space-y-4 animate-in slide-in-from-bottom-2 duration-300">
									<div className="bg-red-50 p-4 rounded-lg border border-red-100 flex gap-3">
										<AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
										<p className="text-sm text-red-800 font-medium">
											El reembolso devolverá el dinero a la tarjeta del cliente y restaurará el stock de los productos.
										</p>
									</div>
									<div className="space-y-2">
										<label className="text-sm font-bold text-[#5E3E2B]">Motivo del reembolso</label>
										<Textarea
											placeholder="Ej: No hay insumos para preparar el café seleccionado..."
											value={refundReason}
											onChange={(e) => setRefundReason(e.target.value)}
											className="bg-white border-[#e1ceb2] focus-visible:ring-[#b76b39]"
										/>
									</div>
									<div className="flex gap-2">
										<Button variant="ghost" className="flex-1" onClick={() => setShowRefundConfirm(false)} disabled={isRefunding}>
											Cancelar
										</Button>
										<Button
											className="flex-1 bg-red-600 hover:bg-red-700 text-white"
											onClick={handleRefundSubmit}
											disabled={!refundReason.trim() || isRefunding}
										>
											{isRefunding ? 'Procesando...' : 'Confirmar Reembolso'}
										</Button>
									</div>
								</div>
							)}
						</div>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
};
