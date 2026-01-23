import { useQuery } from '@tanstack/react-query';
import { PopularProduct } from '../types/popular-products.type';

export const usePopularProducts = () => {
	return useQuery<PopularProduct[]>({
		queryKey: ['products', 'popular'],
		queryFn: async () => {
			const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/public/products/popular`);
			if (!res.ok) throw new Error('Error al cargar productos populares');
			return res.json();
		},
		staleTime: 1000 * 60 * 60, // 1 hora
		retry: 1,
	});
};
