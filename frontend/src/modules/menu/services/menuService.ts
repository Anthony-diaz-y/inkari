// src/modules/menu/services/menuService.ts
import api from '@/shared/api/api';
import { Category, ProductDetail } from '../types/menu'; // <-- USA TUS TIPOS DE MENU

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

	getProductById: async (productId: number | string) => {
		const { data } = await api.get<ProductDetail>(`/public/products/${productId}`);
		return data;
	},

	getPopularProducts: async () => {
		const { data } = await api.get<ProductDetail[]>('/public/products/popular');
		return data;
	},
};
