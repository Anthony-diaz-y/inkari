'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '../store/cartStore';
import Link from 'next/link';
import { ArrowLeft, ShoppingBag, Trash2, Plus, Minus, Coffee } from 'lucide-react';
import Image from 'next/image';
import { useEffect } from 'react';

export default function CartContainer() {
	const { items, updateQuantity, removeItem, getSubtotal } = useCartStore();
	const isEmpty = items.length === 0;
	const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

	useEffect(() => {
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}, []);

	return (
		<div className="min-h-screen bg-background flex flex-col font-poppins">
			{/* Header */}
			<header className="sticky top-0 z-20 bg-background/90 backdrop-blur-md border-b border-border px-4 py-3.5">
				<div className="max-w-2xl mx-auto flex items-center gap-3">
					<Link
						href="/ecommerce/menu"
						className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-[var(--color-spanish)]/40 transition-colors group"
					>
						<ArrowLeft className="w-4 h-4 text-foreground group-hover:-translate-x-0.5 transition-transform" />
					</Link>
					<div className="flex-1">
						<p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[var(--color-beaver)]">Inkari Coffee</p>
						<h1 className="text-lg font-bold text-foreground leading-tight">Mi Carrito</h1>
					</div>
					{!isEmpty && (
						<span className="text-[10px] font-bold bg-[var(--color-irish)] text-white px-2.5 py-1 rounded-full">
							{itemCount} {itemCount === 1 ? 'item' : 'items'}
						</span>
					)}
				</div>
			</header>

			<main className="flex-1 flex flex-col px-4 py-6 max-w-2xl mx-auto w-full">
				<AnimatePresence mode="wait">
					{isEmpty ? (
						/* ── Estado vacío ── */
						<motion.div
							key="empty"
							initial={{ opacity: 0, y: 16 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -16 }}
							className="flex-1 flex flex-col items-center justify-center text-center py-24"
						>
							<div className="relative mb-8">
								<div className="w-28 h-28 rounded-3xl bg-[var(--color-spanish)]/30 flex items-center justify-center">
									<ShoppingBag size={48} className="text-[var(--color-beaver)]" />
								</div>
								<div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-[var(--color-irish)]/10 flex items-center justify-center">
									<Coffee size={18} className="text-[var(--color-irish)]" />
								</div>
							</div>

							<p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--color-beaver)] mb-2">Carrito vacío</p>
							<h2 className="text-2xl font-bold text-foreground mb-2">¿Antojo de café?</h2>
							<p className="text-muted-foreground text-sm mb-8 max-w-xs leading-relaxed">
								Explora nuestro menú y personaliza tu bebida perfecta.
							</p>

							<Link href="/ecommerce/menu" className="w-full max-w-xs">
								<button className="w-full bg-[var(--color-irish)] text-white font-bold py-3.5 rounded-full shadow-lg shadow-[var(--color-irish)]/20 hover:bg-[var(--color-mojo)] active:scale-95 transition-all text-sm uppercase tracking-widest">
									Ver Menú
								</button>
							</Link>
						</motion.div>
					) : (
						/* ── Lista de items ── */
						<motion.div
							key="list"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							className="flex flex-col gap-6"
						>
							{/* Items */}
							<div className="space-y-3">
								<AnimatePresence initial={false}>
									{items.map((item) => (
										<motion.div
											key={item.id}
											layout
											initial={{ opacity: 0, x: -16 }}
											animate={{ opacity: 1, x: 0 }}
											exit={{ opacity: 0, x: 16, height: 0, marginBottom: 0 }}
											transition={{ duration: 0.25 }}
											className="flex gap-4 p-4 border border-border rounded-2xl bg-card"
										>
											{/* Imagen */}
											<div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[var(--color-spanish)]/20 shrink-0">
												<Image src={item.image} alt={item.name} fill className="object-cover" />
											</div>

											{/* Info */}
											<div className="flex-1 flex flex-col justify-between min-w-0">
												<div className="flex justify-between items-start gap-2">
													<div className="min-w-0">
														<h3 className="font-bold text-sm text-foreground leading-tight truncate">{item.name}</h3>
														<p className="text-[11px] text-muted-foreground mt-0.5">
															{item.sizeName}
															{item.customizations.length > 0 && (
																<span className="text-[var(--color-beaver)]">
																	{' '}
																	· {item.customizations.length} extra{item.customizations.length > 1 ? 's' : ''}
																</span>
															)}
														</p>
													</div>
													<button
														onClick={() => removeItem(item.id)}
														className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-all"
													>
														<Trash2 size={14} />
													</button>
												</div>

												<div className="flex justify-between items-center mt-2">
													{/* Control cantidad */}
													<div className="flex items-center gap-2 bg-muted rounded-full border border-border px-1 py-0.5">
														<button
															onClick={() => updateQuantity(item.id, item.quantity - 1)}
															className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[var(--color-spanish)]/40 text-foreground transition-colors"
														>
															<Minus size={12} />
														</button>
														<span className="font-bold text-sm min-w-[20px] text-center tabular-nums">{item.quantity}</span>
														<button
															onClick={() => updateQuantity(item.id, item.quantity + 1)}
															className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[var(--color-spanish)]/40 text-foreground transition-colors"
														>
															<Plus size={12} />
														</button>
													</div>

													{/* Precio */}
													<motion.p
														key={item.price * item.quantity}
														initial={{ opacity: 0.5, scale: 0.96 }}
														animate={{ opacity: 1, scale: 1 }}
														className="font-bold text-[var(--color-reno)] text-base"
													>
														S/ {(item.price * item.quantity).toFixed(2)}
													</motion.p>
												</div>
											</div>
										</motion.div>
									))}
								</AnimatePresence>
							</div>

							{/* Resumen */}
							<div className="border-t border-border pt-6 space-y-5 mt-2">
								{/* Desglose */}
								<div className="space-y-2">
									<div className="flex justify-between text-sm text-muted-foreground">
										<span>
											Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
										</span>
										<span>S/ {getSubtotal().toFixed(2)}</span>
									</div>
									<div className="flex justify-between text-sm text-muted-foreground">
										<span>Recojo en tienda</span>
										<span className="text-green-600 font-medium">Gratis</span>
									</div>
								</div>

								{/* Total */}
								<div className="flex justify-between items-center py-4 border-t border-border">
									<div>
										<p className="text-[9px] font-bold uppercase tracking-widest text-[var(--color-beaver)] mb-0.5">
											Total estimado
										</p>
										<AnimatePresence mode="wait">
											<motion.span
												key={getSubtotal()}
												initial={{ opacity: 0, y: 4 }}
												animate={{ opacity: 1, y: 0 }}
												exit={{ opacity: 0, y: -4 }}
												className="text-2xl font-black text-[var(--color-reno)]"
											>
												S/ {getSubtotal().toFixed(2)}
											</motion.span>
										</AnimatePresence>
									</div>
									<p className="text-[10px] text-muted-foreground text-right max-w-[120px] leading-relaxed">
										Precio final con descuentos en el checkout
									</p>
								</div>

								{/* CTA */}
								<Link href="/ecommerce/checkout" className="block">
									<button className="w-full bg-[var(--color-irish)] text-white font-bold py-4 rounded-full shadow-lg shadow-[var(--color-irish)]/20 hover:bg-[var(--color-mojo)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm uppercase tracking-widest">
										Continuar al pago
										<ArrowLeft size={14} className="rotate-180" />
									</button>
								</Link>

								<Link
									href="/ecommerce/menu"
									className="block text-center text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
								>
									← Seguir comprando
								</Link>
							</div>
						</motion.div>
					)}
				</AnimatePresence>
			</main>
		</div>
	);
}
