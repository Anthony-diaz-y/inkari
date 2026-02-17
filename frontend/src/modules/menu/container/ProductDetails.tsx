'use client';

import { motion } from 'framer-motion';
import { ChevronLeft, Leaf, Minus, Plus, ShoppingCart, Coffee } from 'lucide-react';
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
			{/* NAVEGACIÓN SUPERIOR */}
			<nav className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b border-border px-6 py-4">
				<div className="max-w-7xl mx-auto flex items-center justify-between">
					<div className="flex items-center text-sm font-medium gap-3">
						<Link href="/ecommerce/menu" className="p-2 hover:bg-muted rounded-full transition-colors group">
							<ChevronLeft className="w-5 h-5 text-primary group-hover:-translate-x-1 transition-transform" />
						</Link>
						<div className="flex items-center gap-2 text-muted-foreground uppercase tracking-widest text-[10px]">
							<Link href="/ecommerce/menu" className="hover:text-primary transition-colors">
								Menú
							</Link>
							<span className="text-border">/</span>
							<Link href={`/ecommerce/menu?category=${categorySlug}`} className="hover:text-primary transition-colors">
								{initialProduct.category.name}
							</Link>
							<span className="text-border">/</span>
							<span className="font-bold text-foreground">{initialProduct.name}</span>
						</div>
					</div>
				</div>
			</nav>

			<div className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full">
				<div className="w-full md:w-1/2 flex flex-col items-center justify-center p-8 md:p-16 lg:sticky lg:top-20 lg:h-[calc(100vh-80px)]">
					<div className="relative w-full aspect-square max-w-[400px]">
						<div className="absolute inset-0 bg-spanish/20 rounded-full scale-110 blur-3xl" />
						<motion.div layoutId={`product-image-${initialProduct.id}`} className="relative w-full h-full">
							<Image
								src={initialProduct.image}
								alt={initialProduct.name}
								fill
								className="object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.2)]"
								priority
							/>
						</motion.div>
					</div>

					<div className="mt-8 text-center space-y-4">
						<Badge
							variant="outline"
							className="border-primary/30 text-primary font-bold px-3 py-0.5 text-[10px] tracking-widest uppercase"
						>
							Inkari
						</Badge>
						<h1 className="text-4xl md:text-5xl font-black tracking-tighter text-primary leading-none uppercase">
							{initialProduct.name}
						</h1>
						<p className="text-sm text-muted-foreground max-w-sm mx-auto font-medium leading-relaxed italic">
							{initialProduct.description}
						</p>
					</div>
				</div>

				{/* ZONA DE PERSONALIZACIÓN */}
				<div className="w-full md:w-1/2 p-6 md:p-12 lg:p-20 space-y-12 mb-20">
					<header className="space-y-2 border-b border-border pb-6">
						<h2 className="text-2xl font-black text-foreground uppercase tracking-tight">Personaliza tu bebida</h2>
						<p className="text-muted-foreground flex items-center gap-2 text-xs font-medium">
							<Leaf className="w-3 h-3 text-reno" /> Ingredientes orgánicos preparados al momento
						</p>
					</header>

					{/* SI NO HAY NADA, MOSTRAR MENSAJE SIMPLE */}
					{!hasCustomizations && (
						<div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-border rounded-3xl space-y-4 bg-muted/30">
							<Coffee className="w-10 h-10 text-muted-foreground opacity-50" />
							<p className="text-sm text-muted-foreground font-medium italic px-6">
								Este producto viene en su presentación original y no permite personalizaciones adicionales.
							</p>
						</div>
					)}

					{/* SECCIÓN TAMAÑOS */}
					{initialProduct.sizes?.length > 0 && (
						<section className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
							<div className="flex items-center justify-between">
								<h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary italic">01. Tamaño</h3>
								<span className="text-[9px] bg-reno text-white px-2 py-0.5 rounded-full font-bold shadow-sm">REQUERIDO</span>
							</div>
							<RadioGroup
								value={selectedSizeId?.toString() || ''}
								onValueChange={(val) => setSelectedSizeId(Number(val))}
								className="grid grid-cols-1 gap-3"
							>
								{initialProduct.sizes.map((ps: any) => (
									<div
										key={ps.id}
										onClick={() => setSelectedSizeId(ps.id)}
										className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all cursor-pointer ${
											selectedSizeId === ps.id
												? 'border-reno bg-reno/5 shadow-md'
												: 'border-border bg-card hover:border-beaver/50'
										}`}
									>
										<div className="flex items-center gap-4">
											<div
												className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedSizeId === ps.id ? 'border-reno' : 'border-muted-foreground'}`}
											>
												{selectedSizeId === ps.id && <div className="w-2.5 h-2.5 rounded-full bg-reno" />}
											</div>
											<div>
												<p className="font-bold text-sm leading-none">{ps.size.name}</p>
												<p className="text-[10px] text-muted-foreground font-bold mt-1 tracking-tight">{ps.size.volume}</p>
											</div>
										</div>
										<span className="font-bold text-reno text-sm">{ps.displayPrice}</span>
									</div>
								))}
							</RadioGroup>
						</section>
					)}

					{/* SECCIÓN EXTRAS */}
					{initialProduct.customizations?.length > 0 &&
						initialProduct.customizations.map((cust: any, index: number) => (
							<section key={cust.id} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 delay-75">
								<div className="flex items-center justify-between border-b border-border pb-3">
									<h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary italic">
										{`0${initialProduct.sizes?.length > 0 ? index + 2 : index + 1}. ${cust.customizationCategory.name}`}
									</h3>
									{cust.customizationCategory.isRequired && (
										<Badge className="bg-mojo/10 text-mojo border-none font-black text-[9px]">OBLIGATORIO</Badge>
									)}
									{!cust.customizationCategory.isRequired && (
										<Badge className="bg-beaver/10 text-beaver border-none font-black text-[9px]">OPCIONAL</Badge>
									)}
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
												className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${
													isSelected ? 'border-primary bg-primary/5 shadow-sm' : 'border-border bg-card hover:bg-muted/30'
												}`}
											>
												<div className="flex items-center gap-3">
													<div
														className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${isSelected ? 'bg-primary border-primary' : 'border-muted-foreground'}`}
													>
														{isSelected && <Plus className="w-3 h-3 text-white" />}
													</div>
													<span className={`text-sm font-bold ${isSelected ? 'text-primary' : 'text-foreground/80'}`}>
														{opt.name}
													</span>
												</div>
												<span className="text-[10px] font-black text-muted-foreground italic uppercase tracking-tighter">
													{opt.displayPrice}
												</span>
											</div>
										);
									})}
								</div>
							</section>
						))}
				</div>
			</div>

			{/* FOOTER*/}
			<footer className="fixed bottom-0 inset-x-0 bg-background/95 backdrop-blur-md border-t border-border p-4 md:p-6 z-50">
				<div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
					<div className="flex items-center gap-6">
						<div className="flex items-center bg-muted rounded-full p-0.5 border border-border shadow-sm">
							<Button
								variant="ghost"
								size="icon"
								className="h-7 w-7 rounded-full hover:bg-background"
								onClick={decrementQuantity}
								disabled={quantity <= 1}
							>
								<Minus className="h-3 w-3" />
							</Button>
							<span className="w-7 text-center font-black text-base tabular-nums">{quantity}</span>
							<Button
								variant="ghost"
								size="icon"
								className="h-7 w-7 rounded-full hover:bg-background"
								onClick={incrementQuantity}
							>
								<Plus className="h-3 w-3" />
							</Button>
						</div>

						<div className="hidden sm:flex flex-col border-l border-border pl-6">
							<span className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-0.5">
								Subtotal de orden
							</span>
							<motion.span
								key={calculatedPrice}
								initial={{ opacity: 0, y: 5 }}
								animate={{ opacity: 1, y: 0 }}
								className="text-xl font-black text-primary leading-none"
							>
								S/ {calculatedPrice.toFixed(2)}
							</motion.span>
						</div>
					</div>

					<Button
						onClick={handleAddToCart}
						disabled={!canAddToCart}
						className="h-11 md:h-12 px-8 bg-primary hover:bg-irish text-primary-foreground text-[11px] uppercase tracking-widest font-black rounded-full shadow-lg transition-all active:scale-95 group overflow-hidden"
					>
						<ShoppingCart className="w-3.5 h-3.5 mr-2 group-hover:rotate-12 transition-transform" />
						Añadir al pedido
					</Button>
				</div>
			</footer>
		</div>
	);
}
