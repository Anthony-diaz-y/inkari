'use client';

import { useGoogleLogin } from '@react-oauth/google';
import { sileo } from 'sileo';
import { useRouter } from 'next/navigation';
import { authenticateWithGoogle } from '../actions/authenticate-google-action';
import { useState } from 'react';
import { CloudAlert, Coffee, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GoogleLoginBtn() {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);

	const handleGoogleLogin = useGoogleLogin({
		onSuccess: async (tokenResponse) => {
			setIsLoading(true);
			try {
				// tokenResponse.access_token es el ACCESS TOKEN que necesitamos
				const accessToken = tokenResponse.access_token;

				// Validar que el token existe y tiene el formato correcto
				if (!accessToken || typeof accessToken !== 'string') {
					throw new Error('No se recibió el access token de Google');
				}

				// Los access tokens de Google suelen ser largos (más de 50 caracteres)
				if (accessToken.length < 50) {
					console.warn('⚠️ El token parece muy corto, verifica que sea un access token');
				}

				const result = await authenticateWithGoogle(accessToken);

				if (!result.success) {
					throw new Error(result.error || 'Error al iniciar sesión con Google');
				}

				sileo.success({ title: '¡Bienvenido!', description: 'Has iniciado sesión exitosamente con Google.', icon: <Coffee /> });
				router.push('/admin/dashboard');
			} catch (error: any) {
				console.error('❌ Error en Google Login:', error);
				sileo.error({ title: 'Error', description: error.message || 'Error al iniciar sesión con Google', icon: <CloudAlert /> });
			} finally {
				setIsLoading(false);
			}
		},
		onError: () => {
			sileo.error({
				title: 'Error',
				description: 'No se pudo iniciar sesión con Google. Intenta nuevamente.',
				icon: <CloudAlert />,
			});
			setIsLoading(false);
		},
		flow: 'implicit', // Usa el flujo implícito para obtener el access token directamente
		scope: 'profile email', // Scopes necesarios para obtener información del usuario
	});

	return (
		<div className="relative w-full">
			{isLoading && (
				<div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-xl z-10">
					<Loader2 className="size-5 animate-spin text-secondary" />
				</div>
			)}
			<Button type="button" variant="outline" className="w-full" onClick={() => handleGoogleLogin()} disabled={isLoading}>
				<svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
					<path
						d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
						fill="#4285F4"
					/>
					<path
						d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
						fill="#34A853"
					/>
					<path
						d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
						fill="#FBBC05"
					/>
					<path
						d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
						fill="#EA4335"
					/>
				</svg>
				Continuar con Google
			</Button>
		</div>
	);
}
