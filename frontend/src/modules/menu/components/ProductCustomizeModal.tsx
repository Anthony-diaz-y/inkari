'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { motion } from 'framer-motion';
import { ChevronLeft, Coffee, Loader2, Minus, Plus, ShoppingCart } from 'lucide-react';
import Image from 'next/image';
import { useEffect } from 'react';
import { sileo } from 'sileo';

import { useProductDetail } from '../hooks/useMenuData';
import { useProductCustomizationClient } from '../hooks/useProductCustomizationClient';

interface ProductCustomizeModalProps {
	productId: number | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onAddToCart: (cartItem: any) => void;
}

export const ProductCustomizeModal = ({ productId, open, onOpenChange, onAddToCart }: ProductCustomizeModalProps) => {
	const { data: product, isLoading, isError } = useProductDetail(productId);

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
		reset,
		getCartItemData,
	} = useProductCustomizationClient({ product: product || null });

	useEffect(() => {
		if (!open) reset();
	}, [open, reset]);

	const handleAddToCart = () => {
		const cartItem = getCartItemData();
		if (cartItem) {
			onAddToCart(cartItem);
			sileo.success({
				title: 'Añadido al pedido',
				description: `${cartItem.productName} x${cartItem.quantity} ha sido añadido a tu pedido.`,
				icon: <ShoppingCart />,
			});
			onOpenChange(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			{/* max-w-none y h-screen para ocupar todo el espacio */}
			<DialogContent className="max-w-none w-screen h-screen p-0 border-none bg-background overflow-hidden flex flex-col md:flex-row">
				<VisuallyHidden>
					<DialogTitle>{product?.name || 'Detalles del Producto'}</DialogTitle>
				</VisuallyHidden>

				{isLoading ? (
					<div className="flex-1 flex flex-col items-center justify-center bg-background gap-4">
						<Loader2 className="w-12 h-12 animate-spin text-primary" />
						<p className="font-bold tracking-widest text-primary uppercase">Cargando experiencia...</p>
					</div>
				) : isError || !product ? (
					<div className="flex-1 flex flex-col items-center justify-center">
						<Coffee className="w-20 h-20 text-muted mb-4 opacity-20" />
						<p className="text-xl font-medium text-foreground/50">Esta delicia no está disponible.</p>
						<Button onClick={() => onOpenChange(false)} variant="link" className="mt-4">
							Regresar al menú
						</Button>
					</div>
				) : (
					<>
						{/* --- COLUMNA IZQUIERDA: HERO VISUAL (50% Desktop) --- */}
						<div className="relative w-full md:w-1/2 h-[40vh] md:h-full bg-irish overflow-hidden">
							<motion.div
								initial={{ scale: 1.2, opacity: 0 }}
								animate={{ scale: 1, opacity: 1 }}
								transition={{ duration: 0.8, ease: 'easeOut' }}
								className="relative w-full h-full"
							>
								<Image
									src={product.image}
									alt={product.name}
									fill
									className="object-cover md:object-center opacity-90"
									priority
								/>
								<div className="absolute inset-0 bg-gradient-to-t from-irish/80 via-transparent to-black/20 md:bg-gradient-to-r md:from-transparent md:to-background/10" />
							</motion.div>

							{/* Botón Volver Starbucks Style */}
							<Button
								variant="ghost"
								onClick={() => onOpenChange(false)}
								className="absolute top-6 left-6 z-30 text-white bg-black/20 backdrop-blur-md hover:bg-white hover:text-primary rounded-full pr-6 transition-all"
							>
								<ChevronLeft className="w-5 h-5 mr-2" />
								VOLVER
							</Button>

							<div className="absolute bottom-12 left-10 z-20 hidden md:block">
								<Badge className="bg-secondary text-white mb-4 px-4 py-1.5 text-sm uppercase tracking-widest border-none">
									{product.category.name}
								</Badge>
								<h1 className="text-7xl font-black text-white leading-none drop-shadow-2xl">
									{product.name.split(' ').map((word, i) => (
										<span key={i} className="block">
											{word}
										</span>
									))}
								</h1>
							</div>
						</div>

						{/* --- COLUMNA DERECHA: PERSONALIZACIÓN (50% Desktop) --- */}
						<div className="w-full md:w-1/2 h-full flex flex-col bg-background relative">
							<div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-16">
								<div className="max-w-xl mx-auto space-y-12 pb-40">
									{/* Título en Mobile (Oculto en Desktop porque ya está en el Hero) */}
									<div className="md:hidden space-y-2">
										<Badge className="bg-beaver text-white border-none">{product.category.name}</Badge>
										<h2 className="text-4xl font-black text-primary leading-tight">{product.name}</h2>
									</div>

									<section className="space-y-4">
										<p className="text-lg text-foreground/70 leading-relaxed font-light border-l-4 border-reno pl-6 italic">
											{product.description}
										</p>
									</section>

									{/* TAMAÑOS PRO */}
									{product.sizes?.length > 0 && (
										<section className="space-y-6">
											<div className="flex items-center justify-between border-b border-border pb-4">
												<h3 className="text-2xl font-black text-foreground tracking-tight">1. Elige el Tamaño</h3>
												<span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Requerido</span>
											</div>

											<RadioGroup
												value={selectedSizeId?.toString() || ''}
												onValueChange={(val) => setSelectedSizeId(Number(val))}
												className="grid grid-cols-1 sm:grid-cols-2 gap-4"
											>
												{product.sizes.map((ps: any) => (
													<div
														key={ps.id}
														onClick={() => setSelectedSizeId(ps.id)}
														className={`group relative flex items-center justify-between p-6 rounded-2xl border-2 transition-all duration-300 cursor-pointer ${
															selectedSizeId === ps.id
																? 'border-primary bg-primary/5 shadow-xl ring-1 ring-primary/20'
																: 'border-border hover:border-beaver/50 bg-card'
														}`}
													>
														<RadioGroupItem value={ps.id.toString()} id={`size-${ps.id}`} className="sr-only" />
														<div className="space-y-1">
															<p
																className={`font-black text-lg ${selectedSizeId === ps.id ? 'text-primary' : 'text-foreground'}`}
															>
																{ps.size.name}
															</p>
															<p className="text-xs text-muted-foreground font-bold tracking-tighter uppercase">
																{ps.size.volume}
															</p>
														</div>
														<div className="text-right font-black text-primary">{ps.displayPrice}</div>
													</div>
												))}
											</RadioGroup>
										</section>
									)}

									{/* PERSONALIZACIONES (EXTRAS) */}
									{product.customizations?.map((cust: any) => (
										<section key={cust.id} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
											<div className="flex items-center justify-between border-b border-border pb-4">
												<h3 className="text-2xl font-black text-foreground tracking-tight">{cust.customizationCategory.name}</h3>
												{cust.customizationCategory.isRequired && (
													<Badge className="bg-mojo/10 text-mojo border-none font-black text-[10px]">OBLIGATORIO</Badge>
												)}
											</div>

											<div className="grid grid-cols-1 gap-3">
												{cust.customizationCategory.options.map((option: any) => {
													const isSelected = (selectedOptions[cust.id] || []).includes(option.id);
													return (
														<motion.div
															whileHover={{ x: 4 }}
															whileTap={{ scale: 0.99 }}
															key={option.id}
															onClick={() =>
																toggleOption(
																	cust.id,
																	option.id,
																	cust.customizationCategory.selectionType,
																	cust.customizationCategory.maxSelections,
																)
															}
															className={`flex items-center justify-between p-5 rounded-2xl border transition-all cursor-pointer ${
																isSelected ? 'border-primary bg-primary/5 shadow-md' : 'border-border hover:bg-muted/20'
															}`}
														>
															<div className="flex items-center gap-4">
																<div
																	className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${isSelected ? 'bg-primary border-primary text-white' : 'border-border'}`}
																>
																	{isSelected &&
																		(cust.customizationCategory.selectionType === 'multiple' ? (
																			<Plus className="w-4 h-4" />
																		) : (
																			<div className="w-2 h-2 rounded-full bg-white" />
																		))}
																</div>
																<span className={`font-bold ${isSelected ? 'text-primary' : 'text-foreground/80'}`}>
																	{option.name}
																</span>
															</div>
															<span className="text-sm font-black text-muted-foreground">{option.displayPrice}</span>
														</motion.div>
													);
												})}
											</div>
										</section>
									))}
								</div>
							</div>

							{/* FOOTER PERSISTENTE: EL "CHECKOUT BAR" */}
							<footer className="w-full bg-white border-t border-border p-8 md:px-16 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-40">
								<div className="max-w-xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-8">
									{/* Selector de cantidad Pro */}
									<div className="flex items-center bg-muted rounded-full p-1.5 border border-border shadow-inner">
										<Button
											variant="ghost"
											size="icon"
											className="h-12 w-12 rounded-full hover:bg-background"
											onClick={decrementQuantity}
											disabled={quantity <= 1}
										>
											<Minus className="h-5 w-5" />
										</Button>
										<span className="w-14 text-center font-black text-2xl text-primary">{quantity}</span>
										<Button
											variant="ghost"
											size="icon"
											className="h-12 w-12 rounded-full hover:bg-background"
											onClick={incrementQuantity}
										>
											<Plus className="h-5 w-5" />
										</Button>
									</div>

									<div className="flex-1 flex flex-col sm:items-end">
										<p className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">Tu Subtotal</p>
										<div className="flex items-baseline gap-2">
											<span className="text-4xl font-black text-primary leading-none">S/ {calculatedPrice.toFixed(2)}</span>
										</div>
									</div>

									<Button
										onClick={handleAddToCart}
										disabled={!canAddToCart}
										className="w-full sm:w-auto h-16 px-10 bg-primary hover:bg-irish text-white text-lg font-black rounded-full shadow-2xl transition-all active:scale-95 group"
									>
										<ShoppingCart className="w-6 h-6 mr-3 group-hover:animate-bounce" />
										AÑADIR AL PEDIDO
									</Button>
								</div>
							</footer>
						</div>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
};
