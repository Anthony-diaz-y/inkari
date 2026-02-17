'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Calendar, CloudAlert, Download, Loader2, MapPin, Redo, RefreshCcw, ShoppingBag, Tag } from 'lucide-react';
import Image from 'next/image';
import { ClientOrder, ClientOrderItem } from '../types/client-order.types';
import { useCartStore } from '@/modules/cart/store/cartStore';
import { useRouter } from 'next/navigation';
import { generateCartItemId } from '@/modules/cart/utils/cart-helper';
import { sileo } from 'sileo';
import { cn } from '@/shared/lib/utils';
import api from '@/shared/api/api';
import { useState } from 'react';

interface Props {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	order: ClientOrder | null;
}

export const ClientOrderDetailDialog = ({ open, onOpenChange, order }: Props) => {
	const router = useRouter();
	const addItem = useCartStore((state) => state.addItem);
	const [isReordering, setIsReordering] = useState(false);

	if (!order) return null;

	const handleReorder = async () => {
		setIsReordering(true);
		try {
			// Simular retardo para mejorar UX
			await new Promise((resolve) => setTimeout(resolve, 800));
			order.items.forEach((item) => {
				const formattedCustomizations =
					item.customizations?.map((c) => ({
						id: c.id,
						name: c.optionName,
						priceModifier: Number(c.price),
					})) || [];

				const cartItemId = generateCartItemId(item.productId, item.sizeId || 0, formattedCustomizations);

				addItem({
					id: cartItemId,
					productId: item.productId,
					name: item.productName,
					image: item.product.image,
					price: Number(item.unitPrice),
					quantity: item.quantity,
					sizeId: item.sizeId || 0,
					sizeName: item.sizeName,
					customizations: formattedCustomizations,
				});
			});

			sileo.success({
				title: '¡Pedido agregado al carrito!',
				description: 'Reordenaste exitosamente. Revisa tu carrito para finalizar.',
				icon: <Redo />,
			});
			onOpenChange(false);
			router.push('/ecommerce/cart');
		} catch (error) {
			console.error(error);
			sileo.error({
				title: 'Error al reordenar',
				description: 'No se pudo agregar el pedido al carrito. Intenta nuevamente.',
				icon: <CloudAlert />,
			});
		} finally {
			setIsReordering(false);
		}
	};

	const handleDownloadReceipt = async () => {
		try {
			const response = await api.get(`/client/orders/${order.id}/receipt`, {
				responseType: 'blob',
			});

			// Crear link temporal para descargar
			const url = window.URL.createObjectURL(new Blob([response.data]));
			const link = document.createElement('a');
			link.href = url;
			link.setAttribute('download', `recibo-${order.orderNumber}.pdf`);
			document.body.appendChild(link);
			link.click();
			link.remove();
		} catch (error) {
			sileo.error({
				title: 'Error al descargar',
				description: 'No se pudo descargar el recibo. Intenta nuevamente.',
				icon: <CloudAlert />,
			});
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-lg bg-[#FBF9F4] border-[#e1ceb2] p-0 overflow-hidden shadow-2xl [&>button]:text-white [&>button]:opacity-80 [&>button:hover]:opacity-100">
				{/* Header */}
				<div className="bg-[#5B3C29] p-6 text-white relative">
					<div className="flex justify-between items-center mb-4">
						<div className="space-y-1">
							<p className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-70">Resumen del pedido</p>
							<DialogTitle className="text-2xl font-black flex items-center gap-2">
								#{order.orderNumber.split('-')[1]}
							</DialogTitle>
						</div>
						<Badge
							className={cn(
								'border-none backdrop-blur-md px-3 py-1 text-[10px] font-bold uppercase',
								order.status === 'pagado' ? 'bg-green-500/30 text-green-100' : 'bg-white/20 text-white',
							)}
						>
							{order.status.replace('_', ' ')}
						</Badge>
					</div>

					<div className="flex items-center gap-4 text-[11px] font-medium opacity-80">
						<span className="flex items-center gap-1">
							<Calendar className="h-3 w-3" />
							{format(new Date(order.createdAt), 'dd MMMM, yyyy', { locale: es })}
						</span>
						<span className="flex items-center gap-1">
							<ShoppingBag className="h-3 w-3" />
							{order.itemsCount} {order.itemsCount === 1 ? 'producto' : 'productos'}
						</span>
					</div>
				</div>

				<div className="p-6 space-y-6">
					{/* Ubicación */}
					<div className="flex gap-4 items-start">
						<div className="p-2.5 bg-[#F2EDE3] rounded-xl border border-[#e1ceb2]/50 shadow-sm">
							<MapPin className="h-4 w-4 text-[#5B3C29]" />
						</div>
						<div>
							<p className="text-[10px] font-black text-[#857162] uppercase tracking-wider">Dirección de entrega</p>
							<p className="text-sm text-[#342419] font-semibold mt-0.5 leading-snug">{order.deliveryAddress}</p>
						</div>
					</div>

					<Separator className="bg-[#e1ceb2]/40" />

					{/* Lista de Productos */}
					<div className="space-y-4">
						<p className="text-[10px] font-black text-[#857162] uppercase tracking-wider">Artículos en bolsa</p>
						<div className="space-y-4 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
							{order.items.map((item: ClientOrderItem) => (
								<div key={item.id} className="flex justify-between items-start">
									<div className="flex gap-4">
										<div className="relative h-12 w-12 rounded-xl overflow-hidden border border-[#e1ceb2] shadow-sm bg-white">
											<Image src={item.product.image} alt={item.productName} fill className="object-cover" />
										</div>
										<div>
											<p className="text-sm font-bold text-[#5E3E2B]">
												{item.productName} <span className="text-[#b76b39] ml-1">x{item.quantity}</span>
											</p>
											<p className="text-[10px] font-medium text-[#857162] uppercase">{item.sizeName}</p>
											{/* Personalizaciones */}
											{item.customizations.length > 0 && (
												<div className="flex flex-wrap gap-1 mt-1.5">
													{item.customizations.map((cust) => (
														<span
															key={cust.id}
															className="text-[9px] bg-[#F2EDE3] text-[#5B3C29] px-1.5 py-0.5 rounded border border-[#e1ceb2]/50 font-medium"
														>
															+ {cust.optionName}
														</span>
													))}
												</div>
											)}
										</div>
									</div>
									<p className="text-sm font-black text-[#342419]">S/ {Number(item.subtotal).toFixed(2)}</p>
								</div>
							))}
						</div>
					</div>

					{/* Totales y Descuentos */}
					<div className="bg-[#F2EDE3]/60 p-5 rounded-2xl space-y-3 border border-[#e1ceb2]/40">
						<div className="flex justify-between text-[11px] font-bold text-[#857162] uppercase">
							<span>Subtotal</span>
							<span>S/ {Number(order.subtotal).toFixed(2)}</span>
						</div>

						{Number(order.discountAmount) > 0 && (
							<div className="flex justify-between text-[11px] font-bold text-green-600 uppercase items-center gap-1">
								<span className="flex items-center gap-1">
									<Tag className="h-3 w-3" /> Descuento ({order.couponCode})
								</span>
								<span>- S/ {Number(order.discountAmount).toFixed(2)}</span>
							</div>
						)}

						<div className="flex justify-between text-[#342419] font-black text-xl pt-3 border-t border-[#e1ceb2]/60">
							<span className="uppercase text-xs self-center tracking-tighter">Total Pagado</span>
							<span>S/ {Number(order.total).toFixed(2)}</span>
						</div>
					</div>

					{/* Botonoes */}
					<div className="grid grid-cols-2 gap-4">
						<Button
							onClick={handleDownloadReceipt}
							variant="outline"
							className="border-[#e1ceb2] text-[#5E3E2B] gap-2 h-12 hover:bg-secondary cursor-pointer font-bold text-xs uppercase tracking-wider"
						>
							<Download className="h-4 w-4" /> Recibo
						</Button>
						<Button
							onClick={handleReorder}
							disabled={isReordering}
							className="bg-[#5B3C29] hover:bg-[#342419] cursor-pointer text-white gap-2 h-12 font-bold text-xs uppercase tracking-wider shadow-lg shadow-brown-500/20"
						>
							{isReordering ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
							{isReordering ? 'Procesando...' : 'Reordenar'}
						</Button>
					</div>
				</div>

				<div className="h-1.5 w-full bg-[#5B3C29] opacity-10" />
			</DialogContent>
		</Dialog>
	);
};
