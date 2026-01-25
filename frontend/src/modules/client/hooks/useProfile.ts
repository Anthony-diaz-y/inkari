import api from '@/shared/api/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserProfile } from '../types/client-profile.types';

export const useProfile = () => {
	const queryClient = useQueryClient();

	// Obtener Perfil
	const profileQuery = useQuery<UserProfile>({
		queryKey: ['profile'],
		queryFn: async () => {
			const { data } = await api.get('/client/profile');
			return data;
		},
	});

	// Actualizar Perfil
	const updateMutation = useMutation({
		mutationFn: async (updatedData: { dni: string; phone?: string; address: string }) => {
			const { data } = await api.put('/client/profile', updatedData);
			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['profile'] });
		},
	});

	return { profileQuery, updateMutation };
};
