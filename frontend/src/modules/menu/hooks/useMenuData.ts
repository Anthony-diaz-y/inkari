'use client';
import { useCallback, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { menuService } from '../services/menuService';
import { Category, ProductDetail } from '../types/menu';

export function useMenuData() {
	const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

	// OBTENER CATEGORÍAS
	const {
		data: categories = [],
		isLoading: loadingCats,
		error: errorCats,
	} = useQuery<Category[]>({
		queryKey: ['menu', 'categories'],
		queryFn: menuService.getCategories,
		staleTime: 1000 * 60 * 60, // 1 hora
	});

	// OBTENER PRODUCTOS
	const {
		data: products = [],
		isPending: isPendingProds,
		isFetching: isFetchingProds,
		error: errorProds,
	} = useQuery<ProductDetail[]>({
		queryKey: ['menu', 'products', selectedCategory],
		queryFn: () => menuService.getProducts(selectedCategory || undefined),
		staleTime: 1000 * 60 * 5,
		placeholderData: keepPreviousData,
	});

	const filterByCategory = useCallback((categoryId: number | null) => {
		setSelectedCategory(categoryId);
	}, []);

	const getProductsByCategory = useCallback(() => {
		if (!categories.length) return [];

		if (selectedCategory) {
			const cat = categories.find((c) => c.id === selectedCategory);
			return cat ? [{ category: cat, products: products }] : [];
		}

		return categories.map((category) => ({
			category,
			products: products.filter((p) => p.categoryId === category.id),
		}));
	}, [categories, products, selectedCategory]);

	return {
		categories,
		products,
		selectedCategory,
		loadingCategories: loadingCats,
		loadingProducts: isPendingProds,
		isFetchingProds,
		error: errorCats || errorProds ? 'Error al cargar el menú' : null,
		filterByCategory,
		getProductsByCategory,
	};
}

/**
 * Hook para obtener el detalle de un producto por su ID
 */
// export function useProductDetail(productId: number | null) {
// 	return useQuery<ProductDetail>({
// 		queryKey: ['menu', 'product', productId],
// 		queryFn: () => menuService.getProductById(productId!),
// 		enabled: !!productId,
// 		staleTime: 1000 * 60 * 5,
// 	});
// }
