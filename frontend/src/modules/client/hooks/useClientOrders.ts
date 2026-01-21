import { useQuery } from '@tanstack/react-query';
import api from '@/shared/api/api';
import { ClientOrder } from '../types/client-order.types';

export const useClientOrders = () => {
	return useQuery<ClientOrder[]>({
		queryKey: ['client-order-history'],
		queryFn: async () => {
			const { data } = await api.get('/client/orders/history');
			return data;
		},
	});
};
