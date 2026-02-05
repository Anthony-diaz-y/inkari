// src/modules/menu/services/menuService.ts
import api from '@/shared/api/api';
import { Category, ProductDetail } from '../types/menu';

const slugify = (text: string) =>
	text
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '') // Quita tildes
		.replace(/[^\w\s-]/g, '') // Quita caracteres raros
		.replace(/\s+/g, '-') // Espacios por guiones
		.trim();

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

	getProductBySlug: async (slug: string): Promise<ProductDetail | undefined> => {
		// Obtenemos todos los productos
		const { data: products } = await api.get<ProductDetail[]>('/public/products');

		// Buscamos el que coincida con el slug generado
		return products.find((p) => slugify(p.name) === slug);
	},
};
