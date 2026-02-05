'use client';

import Image from 'next/image';
import { ProductDetail } from '../types/menu';
import { useQueryClient } from '@tanstack/react-query';
import { menuService } from '../services/menuService';

interface ProductCardProps {
	product: ProductDetail;
	onClick: () => void; // ← Agregar prop
}

const formatPrice = (price: number | string) => {
	const numPrice = typeof price === 'string' ? parseFloat(price) : price;
	return `S/ ${numPrice.toFixed(2)}`;
};
export default function ProductCard({ product, onClick }: ProductCardProps) {
	const queryClient = useQueryClient();

	// Función de Prefetching para el detalle del producto
	const handlePrefetchDetail = () => {
		queryClient.prefetchQuery({
			queryKey: ['menu', 'product', product.id],
			queryFn: () => menuService.getProductById(product.id),
			staleTime: 1000 * 60 * 5, // Consideramos la data "fresca" por 5 minutos
		});
	};

	return (
		<div
			onClick={onClick} // ← Agregar onClick
			onMouseEnter={handlePrefetchDetail}
			className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer border border-gray-100" // ← Agregar cursor-pointer
		>
			<div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-50">
				{/* Imagen circular con hover effect */}
				<Image
					src={product.image || '/placeholder-product.jpg'}
					alt={product.name}
					fill
					sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
					className="object-cover p-4 group-hover:scale-105 transition-transform duration-300"
					onError={(e) => {
						e.currentTarget.src = '/placeholder-product.jpg';
					}}
				/>

				{/* Badge de stock */}
				{product.stock < 10 && product.stock > 0 && (
					<span className="absolute top-4 right-4 bg-yellow-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-lg">
						Últimas
					</span>
				)}
				{product.stock === 0 && (
					<span className="absolute top-4 right-4 bg-red-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-lg">
						Agotado
					</span>
				)}
			</div>

			<div className="p-5 space-y-3">
				{/* Información del producto */}
				<h3 className="font-bold text-lg text-gray-900 group-hover:text-[#5D4032] transition-colors line-clamp-2">
					{product.name}
				</h3>

				{product.description && <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>}

				{/* Footer con precio y badge */}
				<div className="flex items-center justify-between pt-2 border-t border-gray-100">
					<span className="text-xl font-bold text-[#5D4032]">{formatPrice(product.basePrice)}</span>
					<span className="text-xs font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{product.category.name}</span>
				</div>
			</div>
		</div>
	);
}
