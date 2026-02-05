'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { X, Minus, Plus, ShoppingCart, Coffee, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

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
			toast.success('Producto agregado al carrito');
			onOpenChange(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 bg-[#F5F3EF]">
				<VisuallyHidden>
					<DialogTitle>{product?.name || 'Personalizar producto'}</DialogTitle>
					<DialogDescription>Personaliza tu producto seleccionando tamaño y opciones</DialogDescription>
				</VisuallyHidden>

				{isLoading ? (
					<div className="flex flex-col items-center justify-center py-24 gap-4">
						<Loader2 className="w-10 h-10 animate-spin text-[#5D4032]" />
						<p className="text-[#5D4032] font-medium">Preparando detalles...</p>
					</div>
				) : isError || !product ? (
					<div className="text-center py-20">
						<Coffee className="w-12 h-12 text-gray-300 mx-auto mb-4" />
						<p className="text-gray-500 font-medium">No pudimos cargar el producto</p>
						<Button variant="link" onClick={() => onOpenChange(false)}>
							Cerrar
						</Button>
					</div>
				) : (
					<>
						{/* Header con imagen */}
						<div className="relative h-64 bg-gradient-to-br from-[#5D4032] to-[#8B6F47]">
							<Button
								variant="ghost"
								size="icon"
								onClick={() => onOpenChange(false)}
								className="absolute top-4 right-4 z-10 h-8 w-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-md"
							>
								<X className="h-4 w-4" />
							</Button>

							{product.image ? (
								<Image src={product.image} alt={product.name} fill className="object-cover" priority />
							) : (
								<div className="absolute inset-0 flex items-center justify-center">
									<Coffee className="w-20 h-20 text-white/50" />
								</div>
							)}

							{product.category && (
								<Badge className="absolute bottom-4 left-4 bg-white text-[#5D4032] border-none shadow-sm">
									{product.category.name}
								</Badge>
							)}
						</div>

						<div className="p-6 space-y-8">
							<section>
								<h2 className="text-2xl font-bold text-gray-900 leading-tight">{product.name}</h2>
								{product.description && <p className="text-sm text-gray-600 mt-2 leading-relaxed">{product.description}</p>}
							</section>

							{/* TAMAÑOS CORREGIDOS */}
							{product.sizes && product.sizes.length > 0 && (
								<section className="space-y-4">
									<h3 className="text-base font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
										1. Selecciona tu tamaño
									</h3>
									<RadioGroup
										value={selectedSizeId?.toString() || ''}
										onValueChange={(val) => setSelectedSizeId(Number(val))}
										className="grid grid-cols-1 gap-2"
									>
										{product.sizes.map((ps) => (
											<div
												key={ps.id}
												className={`group flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer ${
													selectedSizeId === ps.id
														? 'border-[#5D4032] bg-[#5D4032]/5 shadow-sm'
														: 'border-gray-100 bg-white hover:border-gray-200'
												}`}
												onClick={() => setSelectedSizeId(ps.id)}
											>
												<div className="flex items-center gap-3">
													<RadioGroupItem value={ps.id.toString()} id={`size-${ps.id}`} className="text-[#5D4032]" />
													<Label htmlFor={`size-${ps.id}`} className="cursor-pointer">
														{/* ACCESO CORRECTO AL NOMBRE ANIDADO */}
														<p className="font-bold text-gray-800">{ps.size.name}</p>
														<p className="text-xs text-gray-500">{ps.size.volume}</p>
													</Label>
												</div>
												{/* USAMOS EL CAMPO DISPLAYPRICE DE TU API */}
												<span className="font-bold text-[#5D4032]">{ps.displayPrice}</span>
											</div>
										))}
									</RadioGroup>
								</section>
							)}

							{/* CUSTOMIZATIONS CORREGIDAS */}
							{product.customizations && product.customizations.length > 0 && (
								<section className="space-y-6">
									<h3 className="text-base font-bold text-gray-900 uppercase tracking-wider">2. Personaliza tu bebida</h3>
									{product.customizations.map((cust) => (
										<div key={cust.id} className="space-y-4">
											<div className="flex justify-between items-end">
												<Label className="text-sm font-bold text-gray-800">{cust.customizationCategory.name}</Label>
												{cust.customizationCategory.isRequired && (
													<span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">
														OBLIGATORIO
													</span>
												)}
											</div>

											<div className="grid grid-cols-1 gap-2">
												{cust.customizationCategory.options.map((option) => {
													const isSelected = (selectedOptions[cust.id] || []).includes(option.id);
													return (
														<div
															key={option.id}
															className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
																isSelected ? 'border-[#5D4032] bg-[#5D4032]/5' : 'border-gray-200 bg-white hover:bg-gray-50'
															}`}
															onClick={() => toggleOption(cust.id, option.id, cust.customizationCategory.selectionType)}
														>
															<div className="flex items-center gap-3">
																{cust.customizationCategory.selectionType === 'multiple' ? (
																	<Checkbox checked={isSelected} className="rounded-md" />
																) : (
																	<div
																		className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-[#5D4032]' : 'border-gray-300'}`}
																	>
																		{isSelected && <div className="w-2 h-2 rounded-full bg-[#5D4032]" />}
																	</div>
																)}
																<span className="text-sm font-medium text-gray-700">{option.name}</span>
															</div>
															{/* USAMOS EL CAMPO DISPLAYPRICE DE TU API */}
															<span className="text-xs font-bold text-gray-500">{option.displayPrice}</span>
														</div>
													);
												})}
											</div>
										</div>
									))}
								</section>
							)}

							{/* MENSAJE PARA PRODUCTOS SIMPLES (Ej: Fresa Frappe) */}
							{!product.sizes?.length && !product.customizations?.length && (
								<div className="bg-white p-8 rounded-2xl border-2 border-dashed border-gray-200 text-center">
									<Coffee className="w-10 h-10 text-gray-300 mx-auto mb-2" />
									<p className="text-gray-500 text-sm">Este producto se sirve en su receta original.</p>
								</div>
							)}
						</div>

						<footer className="sticky bottom-0 bg-white/95 backdrop-blur-sm border-t p-6 shadow-lg">
							<div className="flex items-center justify-between mb-6">
								<div className="flex items-center bg-gray-100 rounded-full p-1">
									<Button
										variant="ghost"
										size="icon"
										className="h-8 w-8 rounded-full"
										onClick={decrementQuantity}
										disabled={quantity <= 1}
									>
										<Minus className="h-3 w-3" />
									</Button>
									<span className="w-8 text-center font-bold">{quantity}</span>
									<Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={incrementQuantity}>
										<Plus className="h-3 w-3" />
									</Button>
								</div>
								<div className="text-right">
									<p className="text-xs text-gray-400 font-bold uppercase">Total</p>
									<p className="text-3xl font-black text-[#5D4032]">S/ {calculatedPrice.toFixed(2)}</p>
								</div>
							</div>

							<Button
								onClick={handleAddToCart}
								disabled={!canAddToCart}
								className="w-full h-14 bg-[#5D4032] hover:bg-[#4a3328] text-white text-lg font-bold rounded-2xl shadow-md transition-transform active:scale-95"
							>
								<ShoppingCart className="w-5 h-5 mr-3" />
								Añadir al Pedido
							</Button>
						</footer>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
};
