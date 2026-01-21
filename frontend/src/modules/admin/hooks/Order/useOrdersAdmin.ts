import api from '@/shared/api/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { OrderResponse } from '../../types/order.types';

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
			toast.success('Reembolso procesado correctamente');
		},
		onError: (error: any) => {
			toast.error(error.response?.data?.error || 'Error al procesar reembolso');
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
			toast.success('Orden reactivada. El stock ha sido validado manualmente.');
		},
		onError: (error: any) => {
			toast.error(error.response?.data?.error || 'Error al intentar restockear');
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
