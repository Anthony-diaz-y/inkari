// src/modules/menu/services/menuService.ts
import api from '@/shared/api/api';
import { Category, ProductDetail } from '../types/menu';

export const menuService = {
	getCategories: async () => {
		const { data } = await api.get<Category[]>('/public/categories');
		return data;
	},

	getProducts: async (categoryId?: number | string) => {
		const { data } = await api.get<ProductDetail[]>('/public/products', {
			params: { categoryId },
		});
		return data;
	},

	getPopularProducts: async () => {
		const { data } = await api.get<ProductDetail[]>('/public/products/popular');
		return data;
	},

	getProductById: async (productId: number | string) => {
		const { data } = await api.get<ProductDetail>(`/public/products/${productId}`);
		return data;
	},

	// Para la tienda (por slug) — usa fetch nativo para aprovechar next: { revalidate }
	getProductBySlug: async (slug: string): Promise<ProductDetail | null> => {
		const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/public/products/by-slug/${slug}`, { next: { revalidate: 60 } });
		if (!res.ok) return null;
		return res.json();
	},

	// Para prefetch client-side desde ProductCard
	getProductBySlugClient: async (slug: string): Promise<ProductDetail | null> => {
		const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/public/products/by-slug/${slug}`);
		if (!res.ok) return null;
		return res.json();
	},
};
