import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/shared/api/api';
import { Coupon, CreateCouponDTO } from '../../types/coupon.types';
import { toast } from 'sonner';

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
			toast.success('Cupón guardado correctamente');
		},
	});

	// DELETE
	const deleteMutation = useMutation({
		mutationFn: async (id: number) => api.delete(`${API_URL}/${id}`),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['coupons'] });
			toast.success('Cupón eliminado');
		},
	});

	// TOGGLE STATUS
	const toggleMutation = useMutation({
		mutationFn: async (id: number) => api.patch(`${API_URL}/${id}/toggle`),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['coupons'] });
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
