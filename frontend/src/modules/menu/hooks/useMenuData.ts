'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { menuService } from '../services/menuService';
import { Category, ProductDetail } from '../types/menu';

export function useMenuData() {
	const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

	// 1. OBTENER CATEGORÍAS
	const {
		data: categories = [],
		isLoading: loadingCats,
		error: errorCats,
	} = useQuery<Category[]>({
		queryKey: ['menu', 'categories'],
		queryFn: menuService.getCategories,
	});

	// 2. OBTENER PRODUCTOS (Con detalle completo)
	const {
		data: products = [],
		isLoading: loadingProds,
		error: errorProds,
	} = useQuery<ProductDetail[]>({
		queryKey: ['menu', 'products', selectedCategory],
		queryFn: () => menuService.getProducts(selectedCategory || undefined),
		staleTime: 1000 * 60 * 5, // Cache de 5 minutos
		// Importante: No intentamos filtrar hasta tener las categorías
		enabled: true,
	});

	const filterByCategory = (categoryId: number | null) => {
		setSelectedCategory(categoryId);
	};

	/**
	 * Agrupa productos por categoría de forma eficiente
	 */
	const getProductsByCategory = () => {
		if (!categories.length) return [];

		if (selectedCategory) {
			const cat = categories.find((c) => c.id === selectedCategory);
			// Forzamos el tipado aquí para evitar el error de NoInfer
			return cat ? [{ category: cat, products: products as ProductDetail[] }] : [];
		}

		return categories.map((category) => ({
			category,
			// Tipamos el parámetro (product: ProductDetail)
			products: (products as ProductDetail[]).filter((product: ProductDetail) => product.categoryId === category.id),
		}));
	};

	return {
		categories,
		products,
		selectedCategory,
		loading: loadingCats || loadingProds,
		error: errorCats || errorProds ? 'Error al cargar el menú' : null,
		filterByCategory,
		getProductsByCategory,
	};
}

export function useProductDetail(productId: number | null) {
	return useQuery<ProductDetail>({
		queryKey: ['menu', 'product', productId],
		queryFn: () => menuService.getProductById(productId!),
		enabled: !!productId, // Solo se ejecuta si hay un ID (cuando se abre el modal)
		staleTime: 1000 * 60 * 5, // 5 minutos de cache
	});
}
