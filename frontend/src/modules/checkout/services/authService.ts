import api from '@/shared/api/api';

export const authService = {
	checkEmailExists: async (email: string) => {
		const { data } = await api.post<{ exists: boolean }>('/public/check-email', { email });
		return data;
	},
};
