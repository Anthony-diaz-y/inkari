'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Category } from '../types/menu';
import { menuService } from '../services/menuService';

interface MenuSidebarProps {
	categories: Category[];
	selectedCategory: number | null;
	onSelectCategory: (categoryId: number | null) => void;
}

export default function MenuSidebar({ categories, selectedCategory, onSelectCategory }: MenuSidebarProps) {
	const queryClient = useQueryClient();

	const handlePrefetchProducts = (categoryId: number | null) => {
		queryClient.prefetchQuery({
			queryKey: ['menu', 'products', categoryId],
			queryFn: () => menuService.getProducts(categoryId || undefined),
			staleTime: 1000 * 60 * 5, // 5 minutos
		});
	};

	return (
		<aside className="w-64 bg-[#F7F7F7] min-h-screen border-r border-gray-200 p-6">
			{/* Header */}
			<div className="mb-6">
				<h2 className="text-2xl font-bold text-[#1E3932] mb-1">Menú</h2>
				<p className="text-sm text-gray-600">Explora nuestros productos</p>
			</div>

			{/* Filtros */}
			<div className="space-y-1">
				<button
					onClick={() => onSelectCategory(null)}
					className={`
            w-full text-left px-4 py-3 rounded-lg font-medium text-sm
            transition-all duration-200
            ${selectedCategory === null ? 'bg-[#6F4E37] text-white shadow-md' : 'text-[#1E3932] hover:bg-gray-200'}
          `}
				>
					Todos los productos
				</button>

				{/* Categorías dinámicas */}
				{categories.map((category) => (
					<button
						key={category.id}
						onClick={() => onSelectCategory(category.id)}
						onMouseEnter={() => handlePrefetchProducts(category.id)}
						className={`
              w-full text-left px-4 py-3 rounded-lg font-medium text-sm
              transition-all duration-200
              ${selectedCategory === category.id ? 'bg-[#6F4E37] text-white shadow-md' : 'text-[#1E3932] hover:bg-gray-200'}
            `}
					>
						{category.name}
					</button>
				))}
			</div>

			{/* Info adicional */}
			<div className="mt-8 p-4 bg-white rounded-lg border border-gray-200">
				<p className="text-xs text-gray-600 leading-relaxed">
					Todos nuestros productos están preparados con ingredientes de primera calidad.
				</p>
			</div>
		</aside>
	);
}
