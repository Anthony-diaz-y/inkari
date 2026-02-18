import api from '@/shared/api/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sileo } from 'sileo';
import { OrderResponse } from '../../types/order.types';
import { CloudAlert } from 'lucide-react';

export const useOrdersAdmin = (page: number, status: string) => {
	const queryClient = useQueryClient();

	// OBTENER ÓRDENES
	const { data, isLoading } = useQuery<OrderResponse>({
		queryKey: ['admin-orders', page, status],
		queryFn: async () => {
			const { data } = await api.get(`/admin/dashboard/orders`, {
				params: { page, limit: 10, status },
			});
			return data;
		},
	});

	// MUTACIÓN PARA REEMBOLSO
	const refundMutation = useMutation({
		mutationFn: async ({ orderId, reason }: { orderId: number; reason: string }) => {
			return api.post(`/admin/dashboard/orders/${orderId}/refund`, { reason });
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
			sileo.success({ title: 'Reembolso procesado', description: 'El reembolso se ha realizado correctamente.' });
		},
		onError: (error: any) => {
			sileo.error({
				title: 'Error al procesar reembolso',
				description: error.response?.data?.error || 'Ocurrió un error al intentar procesar el reembolso.',
				icon: <CloudAlert />,
			});
		},
	});

	// MUTACIÓN PARA RESTOCK
	const restockMutation = useMutation({
		mutationFn: async (orderId: number) => {
			return api.post(`/admin/dashboard/orders/${orderId}/restock`);
		},
		onSuccess: () => {
			// Esto hace que la tabla se vuelva a pedir al servidor y veas el cambio de estado
			queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
			sileo.success({ title: 'Restock procesado', description: 'El restock se ha realizado correctamente.' });
		},
		onError: (error: any) => {
			sileo.error({
				title: 'Error al procesar restock',
				description: error.response?.data?.error || 'Ocurrió un error al intentar procesar el restock.',
				icon: <CloudAlert />,
			});
		},
	});

	return {
		orders: data?.orders || [],
		pagination: {
			totalPages: data?.pagination.totalPages || 1,
			currentPage: data?.pagination.currentPage || 1,
			totalItems: data?.pagination.totalItems || 0,
		},
		stats: data?.stats || {
			totalOrders: 0,
			totalPaid: 0,
			totalRefunds: 0,
			globalTotal: 0,
			netSales: 0,
		},
		loading: isLoading,
		// Acciones de Reembolso
		refundOrder: refundMutation.mutateAsync,
		isRefunding: refundMutation.isPending,
		// Acciones de Restock
		restockOrder: restockMutation.mutateAsync,
		isRestocking: restockMutation.isPending,
	};
};
