'use client';

import { useState, useEffect } from 'react';
import { useCheckoutStore } from '../store/checkoutStore';
import { stores } from '@/modules/store/adapters/StoreData';
import Image from 'next/image';
import { Ticket, X, Check, Loader2, ShoppingBag } from 'lucide-react';
import { sileo } from 'sileo';
import { useCartStore } from '@/modules/cart/store/cartStore';

export function OrderSummary() {
	const { formData, updateFormData } = useCheckoutStore();
	const { items: cartItems, getSubtotal } = useCartStore();

	const [couponInput, setCouponInput] = useState(formData.couponCode || '');
	const [isApplying, setIsApplying] = useState(false);

	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);

	// Valores calculados
	const subtotal = mounted ? getSubtotal() : 0;
	// Usamos directamente el valor del store global para evitar inconsistencias
	const couponDiscount = formData.couponDiscount || 0;
	const amountToPay = Math.max(0, subtotal - couponDiscount);

	const handleApplyCoupon = async () => {
		if (!couponInput || subtotal === 0) return;
		setIsApplying(true);

		try {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/public/coupons/validate`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					code: couponInput.toUpperCase(),
					subtotal: subtotal,
				}),
			});

			const data = await res.json();

			if (data.valid) {
				updateFormData({
					couponCode: data.code,
					couponDiscount: data.discount,
				});
				sileo.success({
					title: 'Cupón aplicado',
					description: `Descuento de S/ ${data.discount.toFixed(2)} aplicado correctamente`,
					icon: <Check />,
				});
			} else {
				sileo.error({
					title: 'Cupón inválido',
					description: 'El código ingresado no es válido o no cumple con los requisitos',
					icon: <X />,
				});
				setCouponInput('');
			}
		} catch (error) {
			sileo.error({ title: 'Error', description: 'No se pudo validar el cupón. Intenta nuevamente.', icon: <X /> });
		} finally {
			setIsApplying(false);
		}
	};

	const removeCoupon = () => {
		updateFormData({
			couponCode: undefined,
			couponDiscount: 0,
		});
		setCouponInput('');
	};

	if (!mounted) return null;

	return (
		<div className="bg-card p-6 rounded-[2rem] border border-border sticky top-6 shadow-sm space-y-6 font-poppins">
			<h2 className="font-black text-lg border-b border-border pb-3 text-irish uppercase tracking-tighter flex items-center gap-2">
				<ShoppingBag className="w-5 h-5 text-reno" />
				Tu Pedido
			</h2>

			{/* Lista de Productos */}
			<div className="max-h-72 overflow-y-auto custom-scrollbar space-y-4 pr-2">
				{cartItems.length > 0 ? (
					cartItems.map((item) => (
						<div key={item.id} className="flex gap-3 animate-in fade-in slide-in-from-right-2 duration-500">
							<div className="relative h-16 w-16 rounded-2xl bg-muted shrink-0 overflow-hidden border border-border">
								<Image src={item.image} alt={item.name} fill className="object-cover" />
							</div>
							<div className="flex-1 min-w-0">
								<h4 className="text-sm font-black text-foreground truncate capitalize">{item.name}</h4>

								<div className="flex flex-col gap-0.5 mt-0.5">
									{/* Tamaño */}
									<p className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
										<span className="font-bold text-beaver uppercase">{item.quantity}x</span> {item.sizeName}
									</p>

									{/* 💡 CUSTOMIZACIONES (EXTRAS) */}
									{item.customizations && item.customizations.length > 0 && (
										<div className="flex flex-wrap gap-x-2">
											{item.customizations.map((extra: any, idx: number) => (
												<p key={idx} className="text-[9px] text-emerald-600 font-bold italic leading-tight">
													+ {extra.optionName}
												</p>
											))}
										</div>
									)}
								</div>

								<p className="text-sm font-black text-irish mt-1">S/ {(item.price * item.quantity).toFixed(2)}</p>
							</div>
						</div>
					))
				) : (
					<div className="py-10 text-center text-xs text-muted-foreground italic">Carrito vacío</div>
				)}
			</div>

			{/* SECCIÓN DE CUPÓN */}
			<div className="py-4 border-t border-dashed border-border">
				<p className="text-[10px] font-bold text-beaver uppercase mb-3 tracking-widest">¿Tienes un código de descuento?</p>

				{formData.couponCode ? (
					<div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-3 rounded-xl animate-in zoom-in-95">
						<div className="flex items-center gap-2">
							<div className="bg-emerald-500 p-1 rounded-full text-white">
								<Check className="w-3 h-3" />
							</div>
							<span className="text-sm font-black text-emerald-700">{formData.couponCode}</span>
						</div>
						<button onClick={removeCoupon} className="p-1.5 hover:bg-emerald-100 rounded-full transition-colors text-emerald-600">
							<X className="w-4 h-4" />
						</button>
					</div>
				) : (
					<div className="flex gap-2">
						<div className="relative flex-1">
							<Ticket className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-beaver" />
							<input
								type="text"
								value={couponInput}
								onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
								placeholder="INGRESAR CUPON"
								className="w-full pl-9 pr-3 py-3 bg-background border border-border rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-reno/20 focus:border-reno transition-all"
							/>
						</div>
						<button
							onClick={handleApplyCoupon}
							disabled={isApplying || !couponInput || subtotal === 0}
							className="bg-irish text-white px-4 py-2 rounded-xl text-xs font-black hover:bg-irish/90 disabled:opacity-50 transition-all flex items-center justify-center min-w-[80px]"
						>
							{isApplying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'APLICAR'}
						</button>
					</div>
				)}
			</div>

			{/* Totales */}
			<div className="space-y-3 pt-4 border-t border-border">
				<div className="flex justify-between text-xs text-beaver font-bold">
					<span className="uppercase tracking-tighter">Subtotal</span>
					<span>S/ {subtotal.toFixed(2)}</span>
				</div>

				{couponDiscount > 0 && (
					<div className="flex justify-between text-xs text-emerald-600 font-bold animate-in slide-in-from-left">
						<span className="uppercase tracking-tighter">Descuento ({formData.couponCode})</span>
						<span>- S/ {couponDiscount.toFixed(2)}</span>
					</div>
				)}

				<div className="pt-4 flex flex-col items-center">
					<span className="text-[10px] uppercase font-black text-beaver tracking-[0.2em] mb-1">Total a pagar</span>
					<div className="text-4xl font-black text-irish flex items-baseline">
						<span className="text-xl mr-1 font-bold">S/</span>
						{amountToPay.toFixed(2)}
					</div>
				</div>
			</div>

			<p className="text-[9px] text-center text-muted-foreground italic leading-tight px-4">
				Los precios ya incluyen impuestos locales. Inkari garantiza la frescura de tus granos.
			</p>
		</div>
	);
}
