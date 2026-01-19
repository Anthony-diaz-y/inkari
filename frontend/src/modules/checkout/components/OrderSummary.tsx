'use client';

import { useState } from 'react';
import { useCheckoutStore } from '../store/checkoutStore';
import { stores } from '@/modules/store/adapters/StoreData';
import Image from 'next/image';
import { Ticket, X, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export function OrderSummary() {
	const { formData, updateFormData } = useCheckoutStore();
	const [couponInput, setCouponInput] = useState(formData.couponCode || '');
	const [isApplying, setIsApplying] = useState(false);

	const [appliedDiscount, setAppliedDiscount] = useState<number>(0);

	const subtotal = 45.0; // Esto luego vendrá del useCartStore
	const selectedStore = stores.find((s) => s.id === formData.storeId);

	const handleApplyCoupon = async () => {
		if (!couponInput) return;
		setIsApplying(true);

		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/client/coupons/validate`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					code: couponInput.toUpperCase(),
					subtotal: subtotal,
				}),
			});

			const data = await res.json();

			if (data.valid) {
				// Escenario: Cupón Válido
				updateFormData({ couponCode: data.code });
				setAppliedDiscount(data.discount); // Guardamos el descuento real
				toast.success(`Cupón aplicado correctamente`);
			} else {
				// Escenario: Cupón inválido o Compra mínima no alcanzada
				toast.error(data.message || 'Cupón no válido', { duration: 5000 });
				setCouponInput('');
			}
		} catch (error) {
			toast.error('Error de conexión con el servidor');
		} finally {
			setIsApplying(false);
		}
	};

	const removeCoupon = () => {
		updateFormData({ couponCode: undefined });
		setCouponInput('');
		setAppliedDiscount(0);
	};

	const finalTotal = subtotal - appliedDiscount;

	return (
		<div className="bg-card p-6 rounded-xl border border-border sticky top-6 shadow-sm space-y-6 font-poppins">
			<h2 className="font-bold text-lg border-b border-border pb-3 text-primary uppercase tracking-tight">Resumen</h2>

			{/* Lista de Productos (Mock) */}
			<div className="max-h-60 overflow-y-auto custom-scrollbar space-y-4 pr-2">
				<div className="flex gap-3 animate-in fade-in duration-500">
					<div className="relative h-14 w-14 rounded-lg bg-muted shrink-0 overflow-hidden border border-border">
						<div className="flex items-center justify-center h-full text-[10px] text-muted-foreground font-bold">INKARI</div>
					</div>
					<div className="flex-1 min-w-0">
						<h4 className="text-sm font-bold text-foreground truncate uppercase">Café de Origen</h4>
						<p className="text-[11px] text-muted-foreground">Cantidad: 1 • Regular</p>
						<p className="text-sm font-bold text-secondary mt-1">S/ {subtotal.toFixed(2)}</p>
					</div>
				</div>
			</div>

			{/* SECCIÓN DE CUPÓN */}
			<div className="py-4 border-t border-dashed border-border">
				<p className="text-[10px] font-bold text-muted-foreground uppercase mb-2 tracking-widest font-poppins">
					¿Tienes un código?
				</p>

				{formData.couponCode ? (
					<div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg animate-in zoom-in-95">
						<div className="flex items-center gap-2">
							<Check className="w-4 h-4 text-emerald-600" />
							<span className="text-sm font-bold text-emerald-600 font-poppins">{formData.couponCode}</span>
						</div>
						<button onClick={removeCoupon} className="p-1 hover:bg-emerald-500/20 rounded-full transition-colors">
							<X className="w-4 h-4 text-emerald-600" />
						</button>
					</div>
				) : (
					<div className="flex gap-2">
						<div className="relative flex-1">
							<Ticket className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
							<input
								type="text"
								value={couponInput}
								onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
								placeholder="CÓDIGO"
								className="w-full pl-9 pr-3 py-2 bg-background border border-border rounded-lg text-xs outline-none focus:ring-1 focus:ring-secondary transition-all font-poppins"
							/>
						</div>
						<button
							onClick={handleApplyCoupon}
							disabled={isApplying || !couponInput}
							className="bg-primary text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center min-w-[70px] font-poppins"
						>
							{isApplying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Aplicar'}
						</button>
					</div>
				)}
			</div>

			{/* Información de Tienda */}
			{selectedStore && (
				<div className="bg-primary/5 p-3 rounded-lg border border-primary/10 animate-in slide-in-from-bottom-2 duration-300">
					<p className="text-[10px] font-bold text-primary uppercase mb-1 tracking-tighter">Punto de Recojo</p>
					<div className="flex items-center gap-3">
						<div className="relative h-10 w-10 rounded-md overflow-hidden shrink-0 border border-primary/20">
							<Image src={selectedStore.image} alt={selectedStore.name} fill className="object-cover" />
						</div>
						<p className="text-[11px] text-foreground leading-tight">
							<span className="font-bold">{selectedStore.name}</span>
							<br />
							<span className="text-muted-foreground">{selectedStore.address}</span>
						</p>
					</div>
				</div>
			)}

			{/* Totales dinámicos */}
			<div className="space-y-3 pt-4 border-t border-border font-poppins">
				<div className="flex justify-between text-xs text-muted-foreground font-medium">
					<span>Subtotal</span>
					<span>S/ {subtotal.toFixed(2)}</span>
				</div>

				{appliedDiscount > 0 && (
					<div className="flex justify-between text-xs text-emerald-600 font-bold animate-in slide-in-from-left">
						<span>Descuento ({formData.couponCode})</span>
						<span>- S/ {appliedDiscount.toFixed(2)}</span>
					</div>
				)}

				<div className="pt-3 flex justify-between items-end">
					<div className="flex flex-col gap-3 w-full">
						<span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Total a pagar</span>
						<span className="text-3xl font-black text-primary leading-none text-center">S/ {finalTotal.toFixed(2)}</span>
					</div>
				</div>
			</div>

			<p className="text-[9px] text-center text-muted-foreground italic leading-tight">
				Precios incluyen IGV. Al pagar aceptas nuestros términos de servicio.
			</p>
		</div>
	);
}
