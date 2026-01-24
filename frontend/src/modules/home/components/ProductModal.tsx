'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingCart, CheckCircle2 } from 'lucide-react';
import { PopularProduct, ProductSize, ProductCustomization } from '../types/popular-products.type';

interface ProductModalProps {
	product: PopularProduct | null;
	isOpen: boolean;
	onClose: () => void;
	onAddToCart: (item: any) => void;
}

export const ProductModal = ({ product, isOpen, onClose, onAddToCart }: ProductModalProps) => {
	const [quantity, setQuantity] = useState(1);
	// Manejo seguro de tamaño inicial
	const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
	const [selectedExtras, setSelectedExtras] = useState<any[]>([]);

	// Sincronizar estado cuando el producto cambia o el modal abre
	useEffect(() => {
		if (product) {
			setSelectedSize(product.sizes.length > 0 ? product.sizes[0] : null);
			setQuantity(1);
			setSelectedExtras([]);
		}
	}, [product, isOpen]);

	if (!product) return null;

	// Lógica de Precios dinámica con protecciones
	const basePrice = parseFloat(product.basePrice || '0');
	const sizeModifier = parseFloat(selectedSize?.priceModifier || '0');
	const extrasTotal = selectedExtras.reduce((acc, extra) => acc + parseFloat(extra.priceModifier || '0'), 0);

	const unitPrice = basePrice + sizeModifier + extrasTotal;
	const totalPrice = unitPrice * quantity;

	const toggleExtra = (extra: any) => {
		setSelectedExtras((prev) => (prev.find((e) => e.id === extra.id) ? prev.filter((e) => e.id !== extra.id) : [...prev, extra]));
	};

	const handleConfirmAdd = () => {
		const cartItem = {
			productId: product.id,
			name: product.name,
			image: product.image,
			size: selectedSize ? { id: selectedSize.id, name: selectedSize.name } : null,
			extras: selectedExtras.map((e) => ({ id: e.id, name: e.name })),
			quantity,
			unitPrice,
			totalPrice,
		};
		onAddToCart(cartItem);
		onClose();
	};

	return (
		<AnimatePresence>
			{isOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={onClose}
						className="absolute inset-0 bg-[#2d1f14]/70 backdrop-blur-md"
					/>

					<motion.div
						initial={{ opacity: 0, scale: 0.9, y: 30 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.9, y: 30 }}
						className="relative w-full max-w-lg overflow-hidden bg-background border border-border rounded-[2.5rem] shadow-2xl flex flex-col max-h-[90vh]"
					>
						{/* Header */}
						<div className="flex justify-between items-center px-8 pt-8 pb-4 bg-background z-10">
							<span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-black font-poppins">
								{product.category?.name}
							</span>
							<button
								onClick={onClose}
								className="p-2 hover:bg-muted/50 rounded-full text-primary transition-transform active:scale-90"
							>
								<X className="w-6 h-6" />
							</button>
						</div>

						<div className="px-8 pb-6 overflow-y-auto">
							{/* Info & Image */}
							<div className="flex gap-6 mb-8 items-start">
								<div className="flex-1">
									<h2 className="text-3xl font-black text-foreground capitalize leading-tight mb-2 font-poppins">
										{product.name}
									</h2>
									<p className="text-muted-foreground text-sm leading-relaxed font-nunito">{product.description}</p>
								</div>
								<div className="relative w-24 h-24 flex-shrink-0">
									<Image
										src={product.image}
										alt={product.name}
										fill
										className="object-cover rounded-3xl border border-border shadow-md"
									/>
								</div>
							</div>

							{/* Tamaños - Solo si existen */}
							{product.sizes.length > 0 && (
								<div className="mb-8">
									<h3 className="text-foreground font-bold text-xs mb-4 uppercase tracking-widest">Tamaño</h3>
									<div className="grid grid-cols-2 gap-3">
										{product.sizes.map((size) => (
											<button
												key={size.id}
												onClick={() => setSelectedSize(size)}
												className={`py-3 px-4 rounded-2xl border-2 transition-all text-sm font-bold ${
													selectedSize?.id === size.id
														? 'border-reno bg-reno/10 text-reno'
														: 'border-border text-muted-foreground hover:border-beaver/40'
												}`}
											>
												<div className="flex justify-between items-center">
													<span className="capitalize">{size.name}</span>
													<span className="text-[10px] opacity-70">+S/ {parseFloat(size.priceModifier || '0').toFixed(2)}</span>
												</div>
											</button>
										))}
									</div>
								</div>
							)}

							{/* Personalizaciones - Manejo de arreglo vacío */}
							<div className="mb-4 p-6 bg-spanish/10 rounded-[2rem] border border-border/40">
								<div className="flex justify-between items-center mb-4">
									<h3 className="text-irish font-black text-sm uppercase tracking-widest">Personalizaciones</h3>
								</div>

								{product.customizations && product.customizations.length > 0 ? (
									<div className="space-y-2">
										{product.customizations.map((cust: ProductCustomization) => (
											<button
												key={cust.customizationCategory.id}
												onClick={() => toggleExtra(cust.customizationCategory)}
												className={`flex items-center justify-between w-full p-3 rounded-xl transition-all border ${
													selectedExtras.find((e) => e.id === cust.customizationCategory.id)
														? 'bg-white border-reno/30 shadow-sm'
														: 'border-transparent hover:bg-white/40'
												}`}
											>
												<div className="flex items-center gap-3">
													<div
														className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${
															selectedExtras.find((e) => e.id === cust.customizationCategory.id)
																? 'bg-reno border-reno'
																: 'border-beaver/30 bg-white'
														}`}
													>
														{selectedExtras.find((e) => e.id === cust.customizationCategory.id) && (
															<CheckCircle2 className="w-3.5 h-3.5 text-white" />
														)}
													</div>
													<span className="text-sm font-semibold text-foreground capitalize">
														{cust.customizationCategory.name}
													</span>
												</div>
											</button>
										))}
									</div>
								) : (
									<div className="py-4 text-center border-2 border-dashed border-border/40 rounded-2xl">
										<p className="text-xs text-muted-foreground italic">Sin extras disponibles para este producto</p>
									</div>
								)}
							</div>
						</div>

						{/* Footer Fijo */}
						<div className="p-8 bg-background border-t border-border">
							<div className="flex items-center justify-between mb-6">
								<div className="flex flex-col">
									<span className="text-[10px] font-bold text-beaver uppercase tracking-widest">Total</span>
									<div className="text-4xl font-black text-irish">
										<span className="text-xl mr-1">S/</span>
										{totalPrice.toFixed(2)}
									</div>
								</div>

								<div className="flex items-center bg-white rounded-2xl p-1 border border-border shadow-sm">
									<button
										onClick={() => setQuantity(Math.max(1, quantity - 1))}
										className="w-10 h-10 flex items-center justify-center text-primary hover:bg-muted/30 rounded-xl"
									>
										<Minus className="w-4 h-4" />
									</button>
									<span className="w-8 text-center font-black">{quantity}</span>
									<button
										onClick={() => setQuantity(quantity + 1)}
										className="w-10 h-10 flex items-center justify-center text-primary hover:bg-muted/30 rounded-xl"
									>
										<Plus className="w-4 h-4" />
									</button>
								</div>
							</div>

							<button
								onClick={handleConfirmAdd}
								className="w-full bg-irish text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl hover:bg-irish/95 transition-all active:scale-[0.97]"
							>
								<ShoppingCart className="w-5 h-5" />
								Añadir al Carrito
							</button>
						</div>
					</motion.div>
				</div>
			)}
		</AnimatePresence>
	);
};
