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

	// SAVE (CREATE OR UPDATE)
	const saveMutation = useMutation({
		mutationFn: async (payload: CreateCouponDTO & { id?: number }) => {
			const { id, ...data } = payload;
			if (id) {
				// Si hay ID, llamamos al endpoint de actualización (PUT)
				return api.put(`${API_URL}/${id}`, data);
			}
			// Si no hay ID, creamos uno nuevo (POST)
			return api.post(API_URL, data);
		},
		onSuccess: (response, variables) => {
			queryClient.invalidateQueries({ queryKey: ['coupons'] });
			const isUpdate = !!variables.id;

			sileo.success({
				title: isUpdate ? 'Cupón actualizado' : 'Cupón guardado',
				description: `El cupón se ha ${isUpdate ? 'actualizado' : 'guardado'} exitosamente.`,
			});
		},
		onError: (error: any) => {
			const errorMessage = error.response?.data?.error || 'Hubo un problema. Intenta nuevamente.';
			sileo.error({
				title: 'Error en la operación',
				description: errorMessage,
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
