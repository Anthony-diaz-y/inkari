import { useQuery } from '@tanstack/react-query';
import api from '@/shared/api/api';

export interface ActivityLog {
	id: number;
	type: 'PAGO_RECIBIDO' | 'NUEVA_ORDEN' | 'CUPON_ELIMINADO' | 'CUPON_CREADO' | 'CUPON_DESACTIVADO';
	userId: number | null;
	description: string;
	createdAt: string;
	user: { name: string; role: string } | null;
}

export const useRecentActivity = () => {
	return useQuery<ActivityLog[]>({
		queryKey: ['admin-activity'],
		queryFn: async () => {
			const { data } = await api.get('/admin/dashboard/activity');
			return data;
		},
		staleTime: 1000 * 60, // Refrescar cada minuto
	});
};
