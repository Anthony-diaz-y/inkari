import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/shared/api/api';

export const useAISuggestions = () => {
	const queryClient = useQueryClient();

	const query = useQuery({
		queryKey: ['ai-suggestions'],
		queryFn: async () => {
			const { data } = await api.get('/admin/dashboard/ai-suggestions');
			return data;
		},
		staleTime: 1000 * 60 * 60, // 1 hora de caché en el cliente
	});

	const mutation = useMutation({
		mutationFn: async () => {
			const { data } = await api.post('/admin/dashboard/ai-suggestions/refresh');
			return data;
		},
		onSuccess: (newData) => {
			queryClient.invalidateQueries({ queryKey: ['admin-activity'] });

			queryClient.setQueryData(['ai-suggestions'], newData);

			// queryClient.invalidateQueries({ queryKey: ['ai-suggestions'] });
		},
	});

	return {
		suggestions: query.data,
		isLoading: query.isLoading,
		refresh: mutation.mutate,
		isRefreshing: mutation.isPending,
	};
};
