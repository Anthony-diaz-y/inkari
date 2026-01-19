import { useQuery } from '@tanstack/react-query';
import api from '@/shared/api/api';
import { DashboardResponse } from '../../types/dashboard.types';

interface DashboardParams {
	period: 'monthly' | 'yearly' | 'weekly';
	year?: number;
	month?: number;
}

export const useDashboardStats = (params: DashboardParams) => {
	return useQuery<DashboardResponse>({
		queryKey: ['admin-stats', params],
		queryFn: async () => {
			const cleanParams: any = { period: params.period };

			if (params.period === 'monthly') {
				cleanParams.year = params.year;
				cleanParams.month = params.month;
			} else if (params.period === 'yearly') {
				cleanParams.year = params.year;
			}

			const { data } = await api.get('/admin/dashboard/stats', {
				params: cleanParams,
				withCredentials: true,
			});
			return data;
		},
		placeholderData: (previousData) => previousData,
		staleTime: 1000 * 60 * 5, // 5 minutos de caché
		select: (data): DashboardResponse => ({
			...data,
			generalStatus: data.generalStatus || {
				sales: { value: 0, growth: 0 },
				netRevenue: { value: 0 },
				discounts: { value: 0 },
				orders: { value: 0, growth: 0 },
				customers: { value: 0, growth: 0 },
				avgTicket: { value: 0 },
			},
			topProducts: data.topProducts || [],
			salesHistory: data.salesHistory || [],
			categoryAnalysis: data.categoryAnalysis || [],
			topCustomizations: data.topCustomizations || [],
		}),
	});
};
