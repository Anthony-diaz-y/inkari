'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Leaf, Minus, Plus, ShoppingCart, Coffee, Check } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { sileo } from 'sileo';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RadioGroup } from '@/components/ui/radio-group';
import { useCartStore } from '@/modules/cart/store/cartStore';
import { useProductCustomizationClient } from '../hooks/useProductCustomizationClient';
import Link from 'next/link';

export default function ProductDetailsContainer({ initialProduct }: { initialProduct: any }) {
	const addItem = useCartStore((state) => state.addItem);
	const categorySlug = initialProduct.category.name.toLowerCase().replace(/ /g, '-');

	const {
		selectedSizeId,
		setSelectedSizeId,
		selectedOptions,
		toggleOption,
		quantity,
		incrementQuantity,
		decrementQuantity,
		calculatedPrice,
		canAddToCart,
		getCartItemData,
	} = useProductCustomizationClient({ product: initialProduct });

	const handleAddToCart = () => {
		const data = getCartItemData();
		if (data) {
			addItem({
				id: `${data.productId}-${data.selectedSize?.sizeId || 'def'}-${Date.now()}`,
				productId: data.productId,
				name: data.productName,
				image: data.image,
				price: data.totalPrice,
				quantity: data.quantity,
				sizeId: data.selectedSize?.sizeId ?? null,
				sizeName: data.selectedSize?.sizeName || 'Normal',
				customizations: data.customizations?.flatMap((c: any) => c.options) || [],
			});
			sileo.success({
				title: 'Añadido al pedido',
				description: `${data.productName} ha sido añadido a tu pedido.`,
				icon: <ShoppingCart />,
			});
		}
	};

	const hasCustomizations = initialProduct.sizes?.length > 0 || initialProduct.customizations?.length > 0;

	return (
		<div className="flex flex-col min-h-screen bg-background text-foreground">
			{/* NAVEGACIÓN */}
			<nav className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b border-border px-6 py-3.5">
				<div className="max-w-7xl mx-auto flex items-center gap-3">
					<Link
						href="/ecommerce/menu"
						className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-[var(--color-spanish)]/40 transition-colors group"
					>
						<ChevronLeft className="w-4 h-4 text-foreground group-hover:-translate-x-0.5 transition-transform" />
					</Link>
					<div className="flex items-center gap-2 text-muted-foreground text-[10px] uppercase tracking-widest font-semibold">
						<Link href="/ecommerce/menu" className="hover:text-foreground transition-colors">
							Menú
						</Link>
						<span className="text-border">/</span>
						<Link href={`/ecommerce/menu?category=${categorySlug}`} className="hover:text-foreground transition-colors">
							{initialProduct.category.name}
						</Link>
						<span className="text-border">/</span>
						<span className="text-foreground">{initialProduct.name}</span>
					</div>
				</div>
			</nav>

			<div className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full">
				{/* ── PANEL IZQUIERDO — Imagen ── */}
				<div className="w-full md:w-1/2 relative flex flex-col items-center justify-center p-8 md:p-16 lg:sticky lg:top-[57px] lg:h-[calc(100vh-57px)] overflow-hidden">
					{/* Fondo atmosférico */}
					<div className="absolute inset-0 pointer-events-none">
						<div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[var(--color-spanish)]/30 rounded-full blur-3xl" />
						<div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-[var(--color-reno)]/10 rounded-full blur-2xl" />
					</div>

					{/* Imagen */}
					<motion.div
						layoutId={`product-image-${initialProduct.id}`}
						className="relative w-full aspect-square max-w-[380px] z-10"
					>
						<Image
							src={initialProduct.image}
							alt={initialProduct.name}
							fill
							className="object-contain drop-shadow-[0_30px_60px_rgba(0,0,0,0.18)]"
							priority
						/>
					</motion.div>

					{/* Info debajo de la imagen */}
					<motion.div
						initial={{ opacity: 0, y: 16 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.2, duration: 0.5 }}
						className="relative z-10 mt-8 text-center space-y-3 max-w-xs"
					>
						<p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[var(--color-beaver)]">
							{initialProduct.category.name}
						</p>
						<h1 className="text-3xl md:text-4xl font-black tracking-tight text-foreground leading-tight">
							{initialProduct.name}
						</h1>
						{initialProduct.description && (
							<p className="text-sm text-muted-foreground leading-relaxed">{initialProduct.description}</p>
						)}

						{/* Decorative line */}
						<div className="flex items-center justify-center gap-3 pt-1">
							<div className="w-6 h-px bg-[var(--color-reno)]/50" />
							<Leaf className="w-3 h-3 text-[var(--color-reno)]/60" />
							<div className="w-6 h-px bg-[var(--color-reno)]/50" />
						</div>
					</motion.div>
				</div>

				{/* ── PANEL DERECHO — Personalización ── */}
				<div className="w-full md:w-1/2 border-l border-border">
					<div className="p-6 md:p-10 lg:p-14 space-y-10 mb-28">
						{/* Header sección */}
						<motion.header
							initial={{ opacity: 0, y: 12 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.1 }}
							className="space-y-1"
						>
							<p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--color-beaver)]">Configuración</p>
							<h2 className="text-2xl font-bold text-foreground">Personaliza tu bebida</h2>
						</motion.header>

						{/* Sin personalizaciones */}
						{!hasCustomizations && (
							<div className="flex flex-col items-center justify-center py-14 text-center border border-dashed border-border rounded-2xl space-y-3 bg-muted/20">
								<div className="w-12 h-12 rounded-2xl bg-[var(--color-spanish)]/30 flex items-center justify-center">
									<Coffee className="w-5 h-5 text-[var(--color-beaver)]" />
								</div>
								<p className="text-sm text-muted-foreground leading-relaxed max-w-[220px]">
									Este producto viene en su presentación original.
								</p>
							</div>
						)}

						{/* TAMAÑOS */}
						{initialProduct.sizes?.length > 0 && (
							<motion.section
								initial={{ opacity: 0, x: 12 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: 0.15, duration: 0.4 }}
								className="space-y-4"
							>
								<div className="flex items-center justify-between">
									<div>
										<p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[var(--color-beaver)] mb-0.5">01</p>
										<h3 className="text-sm font-bold text-foreground">Tamaño</h3>
									</div>
									<span className="text-[9px] font-bold uppercase tracking-wider bg-[var(--color-reno)] text-white px-2.5 py-1 rounded-full">
										Requerido
									</span>
								</div>

								<RadioGroup
									value={selectedSizeId?.toString() || ''}
									onValueChange={(val) => setSelectedSizeId(Number(val))}
									className="grid grid-cols-1 gap-2.5"
								>
									{initialProduct.sizes.map((ps: any) => {
										const isActive = selectedSizeId === ps.id;
										return (
											<div
												key={ps.id}
												onClick={() => setSelectedSizeId(ps.id)}
												className={`relative flex items-center justify-between px-4 py-3.5 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
													isActive
														? 'border-[var(--color-reno)] bg-[var(--color-reno)]/5'
														: 'border-border hover:border-[var(--color-beaver)]/50 hover:bg-muted/30'
												}`}
											>
												<div className="flex items-center gap-3">
													{/* Radio visual */}
													<div
														className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${isActive ? 'border-[var(--color-reno)]' : 'border-muted-foreground/40'}`}
													>
														{isActive && <div className="w-2 h-2 rounded-full bg-[var(--color-reno)]" />}
													</div>
													<div>
														<p className="font-semibold text-sm text-foreground leading-none">{ps.size.name}</p>
														{ps.size.volume && <p className="text-[10px] text-muted-foreground mt-0.5">{ps.size.volume}</p>}
													</div>
												</div>
												<span
													className={`text-sm font-bold transition-colors ${isActive ? 'text-[var(--color-reno)]' : 'text-muted-foreground'}`}
												>
													{ps.displayPrice}
												</span>
											</div>
										);
									})}
								</RadioGroup>
							</motion.section>
						)}

						{/* EXTRAS / PERSONALIZACIONES */}
						{initialProduct.customizations?.length > 0 &&
							initialProduct.customizations.map((cust: any, index: number) => {
								const stepNumber = (initialProduct.sizes?.length > 0 ? index + 2 : index + 1).toString().padStart(2, '0');
								const isRequired = cust.customizationCategory.isRequired;

								return (
									<motion.section
										key={cust.id}
										initial={{ opacity: 0, x: 12 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ delay: 0.2 + index * 0.07, duration: 0.4 }}
										className="space-y-4"
									>
										<div className="flex items-center justify-between">
											<div>
												<p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[var(--color-beaver)] mb-0.5">
													{stepNumber}
												</p>
												<h3 className="text-sm font-bold text-foreground">{cust.customizationCategory.name}</h3>
											</div>
											<span
												className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
													isRequired
														? 'bg-[var(--color-mojo)]/10 text-[var(--color-mojo)]'
														: 'bg-[var(--color-spanish)]/40 text-[var(--color-beaver)]'
												}`}
											>
												{isRequired ? 'Obligatorio' : 'Opcional'}
											</span>
										</div>

										<div className="grid grid-cols-1 gap-2">
											{cust.customizationCategory.options.map((opt: any) => {
												const isSelected = (selectedOptions[cust.id] || []).includes(opt.id);
												return (
													<div
														key={opt.id}
														onClick={() =>
															toggleOption(
																cust.id,
																opt.id,
																cust.customizationCategory.selectionType,
																cust.customizationCategory.maxSelections,
															)
														}
														className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all duration-200 cursor-pointer ${
															isSelected
																? 'border-[var(--color-irish)] bg-[var(--color-irish)]/5'
																: 'border-border hover:border-[var(--color-beaver)]/40 hover:bg-muted/20'
														}`}
													>
														<div className="flex items-center gap-3">
															{/* Checkbox visual */}
															<div
																className={`w-4 h-4 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
																	isSelected
																		? 'bg-[var(--color-irish)] border-[var(--color-irish)]'
																		: 'border-muted-foreground/40'
																}`}
															>
																<AnimatePresence>
																	{isSelected && (
																		<motion.div
																			initial={{ scale: 0 }}
																			animate={{ scale: 1 }}
																			exit={{ scale: 0 }}
																			transition={{ duration: 0.15 }}
																		>
																			<Check className="w-2.5 h-2.5 text-white" />
																		</motion.div>
																	)}
																</AnimatePresence>
															</div>
															<span
																className={`text-sm font-medium transition-colors ${
																	isSelected ? 'text-[var(--color-irish)]' : 'text-foreground/80'
																}`}
															>
																{opt.name}
															</span>
														</div>
														{opt.displayPrice && (
															<span className="text-[10px] font-semibold text-muted-foreground">{opt.displayPrice}</span>
														)}
													</div>
												);
											})}
										</div>
									</motion.section>
								);
							})}
					</div>
				</div>
			</div>

			{/* ── FOOTER FIJO ── */}
			<footer className="fixed bottom-0 inset-x-0 z-50 bg-background/95 backdrop-blur-md border-t border-border">
				<div className="max-w-7xl mx-auto px-4 md:px-10 py-4 flex items-center justify-between gap-4">
					{/* Cantidad */}
					<div className="flex items-center gap-4">
						<div className="flex items-center bg-muted rounded-full border border-border overflow-hidden">
							<button
								onClick={decrementQuantity}
								disabled={quantity <= 1}
								className="w-9 h-9 flex items-center justify-center text-foreground hover:bg-[var(--color-spanish)]/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
							>
								<Minus className="w-3.5 h-3.5" />
							</button>
							<span className="w-8 text-center font-bold text-sm tabular-nums">{quantity}</span>
							<button
								onClick={incrementQuantity}
								className="w-9 h-9 flex items-center justify-center text-foreground hover:bg-[var(--color-spanish)]/40 transition-colors"
							>
								<Plus className="w-3.5 h-3.5" />
							</button>
						</div>

						{/* Precio — desktop */}
						<div className="hidden sm:flex flex-col pl-4 border-l border-border">
							<span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">Total</span>
							<AnimatePresence mode="wait">
								<motion.span
									key={calculatedPrice}
									initial={{ opacity: 0, y: 4 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -4 }}
									transition={{ duration: 0.15 }}
									className="text-xl font-black text-[var(--color-reno)] leading-none"
								>
									S/ {calculatedPrice.toFixed(2)}
								</motion.span>
							</AnimatePresence>
						</div>
					</div>

					{/* Botón añadir */}
					<motion.button
						onClick={handleAddToCart}
						disabled={!canAddToCart}
						whileTap={{ scale: 0.97 }}
						className="flex items-center gap-2.5 px-7 py-3 rounded-full bg-[var(--color-irish)] text-white text-xs font-bold uppercase tracking-widest shadow-lg shadow-[var(--color-irish)]/20 hover:bg-[var(--color-mojo)] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
					>
						<ShoppingCart className="w-3.5 h-3.5" />
						<span>Añadir al pedido</span>
						{/* Precio en mobile */}
						<span className="sm:hidden font-black">· S/ {calculatedPrice.toFixed(2)}</span>
					</motion.button>
				</div>
			</footer>
		</div>
	);
}
