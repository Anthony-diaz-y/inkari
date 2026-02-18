'use client';

import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Coffee, Ticket } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { sileo } from 'sileo';
import { useCheckoutStore } from '../store/checkoutStore';

export default function CheckoutSuccessPage() {
	const { orderResult, resetCheckout, formData } = useCheckoutStore();
	const router = useRouter();

	// 1. Este Ref actuará como un interruptor de seguridad
	const isManuallyExiting = useRef(false);

	useEffect(() => {
		// 2. Solo redirigimos si NO hay orden Y NO estamos saliendo manualmente
		if (!orderResult && !isManuallyExiting.current) {
			router.push('/ecommerce/cart');
		}
	}, [orderResult, router]);

	if (!orderResult) return null;

	const handleExit = (path: string) => {
		// 3. Activamos el escudo antes de limpiar nada
		isManuallyExiting.current = true;

		// 4. Ahora sí, limpiamos y navegamos con total seguridad
		resetCheckout();
		router.push(path);
	};

	return (
		<div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
			<motion.div
				initial={{ opacity: 0, scale: 0.9 }}
				animate={{ opacity: 1, scale: 1 }}
				className="max-w-md w-full bg-card p-8 rounded-3xl border border-border shadow-2xl text-center"
			>
				<div className="flex justify-center mb-6">
					<div className="bg-secondary/10 p-4 rounded-full">
						<CheckCircle2 className="w-16 h-16 text-secondary" />
					</div>
				</div>

				<h1 className="text-3xl font-poppins font-bold text-primary mb-2">¡Pedido Recibido!</h1>
				<p className="text-muted-foreground mb-6">Tu café está siendo preparado con granos seleccionados.</p>

				{/* Info del Pedido */}
				<div className="bg-muted/30 rounded-2xl p-6 mb-8 space-y-4">
					<div>
						<p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mb-1">Número de orden</p>
						<p className="text-xl font-mono font-bold text-foreground">{orderResult.orderNumber}</p>
					</div>

					<div className="flex items-center justify-center gap-2 text-sm text-primary font-medium">
						<Coffee size={18} />
						<span>Recojo en tienda: 15-20 min</span>
					</div>
				</div>

				{/* Local */}
				<div className="flex flex-col items-center gap-1 my-4 pt-4 border-t border-border/50">
					<p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Punto de recojo</p>
					<p className="text-sm font-bold text-primary italic">{formData.pickupStoreName || 'Sede Seleccionada'}</p>
					<p className="text-[11px] text-muted-foreground">{formData.pickupAddress}</p>
				</div>

				{/* Usuario Nuevo */}
				{orderResult.isNewUser && orderResult.tempPassword && (
					<div className="mb-8 p-4 bg-primary/5 border border-dashed border-primary/30 rounded-xl text-left">
						<div className="flex items-center gap-2 mb-2 text-primary font-bold text-sm">
							<Ticket size={16} />
							<span>¡Bienvenido a la familia!</span>
						</div>

						<div className="text-xs text-muted-foreground leading-relaxed">
							Hemos creado una cuenta para ti. Úsala para acumular puntos Inkari:
							<br />
							<span className="font-bold text-foreground">Contraseña temporal:</span>
							<div className="relative group mt-2 bg-white px-3 py-2 rounded-lg border border-border flex items-center justify-between overflow-hidden">
								<code className="font-mono font-bold text-primary select-all">{orderResult.tempPassword}</code>
								<button
									onClick={() => {
										navigator.clipboard.writeText(orderResult.tempPassword!);
										sileo.success({ title: 'Contraseña copiada', description: '¡Pégala para iniciar sesión!' });
									}}
									className="bg-primary text-white text-[10px] px-2 py-1 rounded font-bold hover:bg-primary/90 transition-colors"
								>
									COPIAR
								</button>
							</div>
						</div>
					</div>
				)}

				{/* Botones */}
				<div className="space-y-3">
					<button
						onClick={() => handleExit('/client/orders')}
						className="w-full cursor-pointer bg-primary text-white py-4 rounded-full font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-primary/90 transition-all active:scale-95"
					>
						Ver mis pedidos
						<ArrowRight size={18} />
					</button>

					<button
						onClick={() => handleExit('/ecommerce')}
						className="block cursor-pointer w-full text-sm font-bold text-muted-foreground hover:text-secondary transition-colors"
					>
						Volver a la tienda
					</button>
				</div>
			</motion.div>

			<p className="mt-8 text-muted-foreground text-sm flex items-center gap-2">
				Gracias por apoyar al café peruano <Coffee size={14} />
			</p>
		</div>
	);
}
