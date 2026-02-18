'use client';

import Image from 'next/image';
import { ProductDetail } from '../types/menu';
import { useQueryClient } from '@tanstack/react-query';
import { menuService } from '../services/menuService';

interface ProductCardProps {
	product: ProductDetail;
}

const formatPrice = (price: number | string) => {
	const n = typeof price === 'string' ? parseFloat(price) : price;
	return `S/ ${n.toFixed(2)}`;
};

export default function ProductCard({ product }: ProductCardProps) {
	const queryClient = useQueryClient();
	const isOutOfStock = product.stock === 0;
	const isLowStock = product.stock > 0 && product.stock < 10;

	const handlePrefetchDetail = () => {
		queryClient.prefetchQuery({
			queryKey: ['menu', 'product', product.id],
			queryFn: () => menuService.getProductById(product.id),
			staleTime: 1000 * 60 * 5,
		});
	};

	return (
		<div
			onMouseEnter={handlePrefetchDetail}
			className={`group relative bg-card rounded-2xl overflow-hidden border border-border transition-all duration-300 hover:shadow-xl hover:shadow-[var(--color-irish)]/8 hover:-translate-y-0.5 cursor-pointer h-full flex flex-col ${
				isOutOfStock ? 'opacity-70' : ''
			}`}
		>
			{/* Imagen */}
			<div className="relative aspect-[4/3] bg-[var(--color-spanish)]/20 overflow-hidden flex-shrink-0">
				<Image
					src={product.image || '/placeholder-product.jpg'}
					alt={product.name}
					fill
					sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
					className={`object-cover transition-transform duration-500 group-hover:scale-105 ${isOutOfStock ? 'grayscale' : ''}`}
					onError={(e) => {
						e.currentTarget.src = '/placeholder-product.jpg';
					}}
				/>

				{/* Overlay sutil en hover */}
				<div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

				{/* Badges */}
				{isOutOfStock && (
					<span className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
						Agotado
					</span>
				)}
				{isLowStock && (
					<span className="absolute top-3 left-3 bg-[var(--color-reno)] text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
						Últimas unidades
					</span>
				)}

				{/* Precio flotante en hover */}
				<div className="absolute bottom-3 right-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
					<span className="bg-[var(--color-irish)] text-white text-sm font-bold px-3 py-1.5 rounded-full shadow-lg">
						{formatPrice(product.basePrice)}
					</span>
				</div>
			</div>

			{/* Contenido */}
			<div className="p-4 flex flex-col flex-1 gap-2">
				{/* Categoría */}
				<p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-beaver)]">{product.category.name}</p>

				{/* Nombre */}
				<h3 className="font-bold text-base text-foreground group-hover:text-[var(--color-irish)] transition-colors duration-200 leading-snug line-clamp-2">
					{product.name}
				</h3>

				{/* Descripción */}
				{product.description && (
					<p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-1">{product.description}</p>
				)}

				{/* Footer */}
				<div className="flex items-center justify-between pt-3 mt-auto border-t border-border/50">
					<span className="text-lg font-bold text-[var(--color-reno)]">{formatPrice(product.basePrice)}</span>
					<span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-irish)]/70 group-hover:text-[var(--color-irish)] transition-colors flex items-center gap-1">
						Ver más
						<svg
							width="12"
							height="12"
							viewBox="0 0 12 12"
							fill="none"
							className="translate-x-0 group-hover:translate-x-0.5 transition-transform"
						>
							<path
								d="M2.5 6H9.5M9.5 6L7 3.5M9.5 6L7 8.5"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
					</span>
				</div>
			</div>
		</div>
	);
}
