import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/shared/api/api';
import { Coupon, CreateCouponDTO } from '../../types/coupon.types';
import { sileo } from 'sileo';
import { CloudAlert } from 'lucide-react';

const API_URL = '/admin/dashboard/coupons';

export const useCoupons = () => {
	const queryClient = useQueryClient();

	// GET ALL
	const { data: coupons = [], isLoading: loading } = useQuery<Coupon[]>({
		queryKey: ['coupons'],
		queryFn: async () => {
			const { data } = await api.get(API_URL);
			return data;
		},
	});

	// CREATE
	const saveMutation = useMutation({
		mutationFn: async (payload: CreateCouponDTO & { id?: number }) => {
			return api.post(API_URL, payload);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['coupons'] });
			sileo.success({ title: 'Cupón guardado', description: 'El cupón se ha guardado exitosamente.' });
		},
		onError: () => {
			sileo.error({
				title: 'Error al guardar',
				description: 'Hubo un problema al guardar el cupón. Intenta nuevamente.',
				icon: <CloudAlert />,
			});
		},
	});

	// DELETE
	const deleteMutation = useMutation({
		mutationFn: async (id: number) => api.delete(`${API_URL}/${id}`),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['coupons'] });
			sileo.success({ title: 'Cupón eliminado', description: 'El cupón se ha eliminado exitosamente.' });
		},
		onError: () => {
			sileo.error({
				title: 'Error al eliminar',
				description: 'Hubo un problema al eliminar el cupón. Intenta nuevamente.',
				icon: <CloudAlert />,
			});
		},
	});

	// TOGGLE STATUS
	const toggleMutation = useMutation({
		mutationFn: async (id: number) => api.patch(`${API_URL}/${id}/toggle`),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['coupons'] });
		},
		onError: () => {
			sileo.error({
				title: 'Error al actualizar estado',
				description: 'Hubo un problema al actualizar el estado del cupón. Intenta nuevamente.',
				icon: <CloudAlert />,
			});
		},
	});

	return {
		coupons,
		loading,
		saveCoupon: saveMutation.mutateAsync,
		deleteCoupon: deleteMutation.mutateAsync,
		toggleCoupon: toggleMutation.mutateAsync,
	};
};
