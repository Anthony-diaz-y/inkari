import { getCurrentUserAction } from '@/modules/admin/actions/user.actions';
import { create } from 'zustand';
import { getTokenAction } from '../actions';

interface AuthState {
	user: any | null;
	token: string | null;
	isAuthenticated: boolean;
	isLoading: boolean;
	checkAuth: () => Promise<void>;
	setAuth: (user: any, token: string) => void;
	logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
	user: null,
	token: null,
	isAuthenticated: false,
	isLoading: true,

	// Recupera la sesión desde las cookies del servidor al cargar la app
	checkAuth: async () => {
		set({ isLoading: true });
		try {
			// Ejecutamos en paralelo para no bloquear el hilo
			const [userResult, token] = await Promise.all([getCurrentUserAction(), getTokenAction()]);

			console.log({ userResult, token });

			if (userResult.success && userResult.user && token) {
				set({
					user: userResult.user,
					token: token,
					isAuthenticated: true,
					isLoading: false,
				});
			} else {
				set({ user: null, token: null, isAuthenticated: false, isLoading: false });
			}
		} catch (error) {
			set({ user: null, token: null, isAuthenticated: false, isLoading: false });
		}
	},

	// Se usa manualmente después del Login exitoso
	setAuth: (user, token) =>
		set({
			user,
			token,
			isAuthenticated: true,
			isLoading: false,
		}),

	logout: () => set({ user: null, token: null, isAuthenticated: false }),
}));
