'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingCart, CheckCircle2 } from 'lucide-react';

interface ProductModalProps {
	product: any;
	isOpen: boolean;
	onClose: () => void;
	onAddToCart: (item: any) => void;
}

export const ProductModal = ({ product, isOpen, onClose, onAddToCart }: ProductModalProps) => {
	const [quantity, setQuantity] = useState(1);
	const [selectedSize, setSelectedSize] = useState(product?.sizes[0] || null);
	const [selectedExtras, setSelectedExtras] = useState<any[]>([]);

	if (!product) return null;

	// Lógica de Precios dinámica
	const basePrice = parseFloat(product.basePrice);
	const sizeModifier = parseFloat(selectedSize?.priceModifier || 0);

	const extrasTotal = selectedExtras.reduce((acc, extra) => {
		return acc + parseFloat(extra.priceModifier);
	}, 0);

	const unitPrice = basePrice + sizeModifier + extrasTotal;
	const totalPrice = unitPrice * quantity;

	// Manejo de selección de extras
	const toggleExtra = (extra: any) => {
		setSelectedExtras((prev) => (prev.find((e) => e.id === extra.id) ? prev.filter((e) => e.id !== extra.id) : [...prev, extra]));
	};

	const handleConfirmAdd = () => {
		const cartItem = {
			productId: product.id,
			name: product.name,
			image: product.image,
			size: {
				id: selectedSize.id,
				name: selectedSize.name,
			},
			extras: selectedExtras.map((e) => ({ id: e.id, name: e.name })),
			quantity,
			unitPrice,
			totalPrice,
		};

		onAddToCart(cartItem);
		onClose();
		// Reset de estados para la próxima apertura
		setQuantity(1);
		setSelectedExtras([]);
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

						<div className="px-8 pb-6 overflow-y-auto custom-scrollbar">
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

							{/* Tamaños */}
							<div className="mb-8">
								<h3 className="text-foreground font-bold text-xs mb-4 uppercase tracking-widest">Tamaño</h3>
								<div className="grid grid-cols-2 gap-3">
									{product.sizes.map((size: any) => (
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
												<span className="text-[10px] opacity-70">+S/ {parseFloat(size.priceModifier).toFixed(2)}</span>
											</div>
										</button>
									))}
								</div>
							</div>

							{/* Sección de Personalizaciones */}
							<div className="mb-4 p-6 bg-spanish/20 rounded-[2rem] border border-border/40">
								<div className="flex justify-between items-center mb-4">
									<h3 className="text-irish font-black text-sm uppercase tracking-widest">Personalizaciones</h3>
									<span className="text-[10px] bg-white px-3 py-1 rounded-full text-beaver font-bold border border-border shadow-sm">
										Opcional
									</span>
								</div>

								{product.customizations && product.customizations.length > 0 ? (
									<div className="space-y-2">
										{product.customizations.map((extra: any) => (
											<button
												key={extra.id}
												onClick={() => toggleExtra(extra)}
												className={`flex items-center justify-between w-full p-3 rounded-xl transition-all border ${
													selectedExtras.find((e) => e.id === extra.id)
														? 'bg-white border-reno/30 shadow-sm'
														: 'border-transparent hover:bg-white/40'
												}`}
											>
												<div className="flex items-center gap-3">
													<div
														className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
															selectedExtras.find((e) => e.id === extra.id) ? 'bg-reno border-reno' : 'border-beaver/30 bg-white'
														}`}
													>
														{selectedExtras.find((e) => e.id === extra.id) && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
													</div>
													<span className="text-sm font-semibold text-foreground capitalize">{extra.name}</span>
												</div>
												<span className="text-xs font-bold text-beaver">+S/ {parseFloat(extra.priceModifier).toFixed(2)}</span>
											</button>
										))}
									</div>
								) : (
									<div className="py-8 flex flex-col items-center justify-center border-2 border-dashed border-border/60 rounded-2xl bg-white/30">
										<p className="text-xs text-muted-foreground italic font-nunito">Sin extras disponibles</p>
									</div>
								)}
							</div>
						</div>

						{/* Footer Fijo */}
						<div className="p-8 bg-background border-t border-border shadow-[0_-15px_40px_rgba(0,0,0,0.04)]">
							<div className="flex items-center justify-between mb-6">
								<div className="flex flex-col">
									<span className="text-[10px] font-bold text-beaver uppercase tracking-widest">Total</span>
									<div className="text-4xl font-black text-irish">
										<span className="text-xl mr-1 font-poppins">S/</span>
										{totalPrice.toFixed(2)}
									</div>
								</div>

								{/* Selector de Cantidad */}
								<div className="flex items-center bg-white rounded-2xl p-1 border border-border shadow-sm">
									<button
										onClick={() => setQuantity(Math.max(1, quantity - 1))}
										className="w-10 h-10 flex items-center justify-center text-primary hover:bg-muted/30 rounded-xl transition-colors"
									>
										<Minus className="w-4 h-4" />
									</button>
									<span className="w-8 text-center font-black text-foreground">{quantity}</span>
									<button
										onClick={() => setQuantity(quantity + 1)}
										className="w-10 h-10 flex items-center justify-center text-primary hover:bg-muted/30 rounded-xl transition-colors"
									>
										<Plus className="w-4 h-4" />
									</button>
								</div>
							</div>

							{/* Botón de agregar */}
							<button
								onClick={handleConfirmAdd}
								className="w-full bg-irish text-primary-foreground py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-xl hover:bg-irish/95 transition-all active:scale-[0.97] group"
							>
								<ShoppingCart className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
								Añadir al Carrito
							</button>
						</div>
					</motion.div>
				</div>
			)}
		</AnimatePresence>
	);
};
