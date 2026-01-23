'use client';

import { useGoogleLogin } from '@react-oauth/google';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { authenticateWithGoogle } from '../actions/authenticate-google-action';
import { useState } from 'react';
import { FcGoogle } from 'react-icons/fc'; // Necesitarás react-icons
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function GoogleLoginBtn() {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);

	const login = useGoogleLogin({
		onSuccess: async (tokenResponse) => {
			setIsLoading(true);
			try {
				// Nota: Dependiendo de tu backend, podrías necesitar el code o el access_token
				const result = await authenticateWithGoogle(tokenResponse.access_token);

				if (!result.success) {
					throw new Error(result.error || 'Error al iniciar sesión con Google');
				}

				toast.success('¡Bienvenido! Sesión iniciada', { icon: '☕' });
				router.push('/admin/dashboard');
			} catch (error: any) {
				toast.error(error.message || 'Error al conectar con el servidor');
			} finally {
				setIsLoading(false);
			}
		},
		onError: () => {
			toast.error('Error al iniciar sesión con Google');
			setIsLoading(false);
		},
	});

	return (
		<motion.button
			whileHover={{ scale: 1.02 }}
			whileTap={{ scale: 0.98 }}
			onClick={() => {
				setIsLoading(true);
				login();
			}}
			disabled={isLoading}
			className="group relative w-full flex items-center justify-center gap-3 py-3 px-4 
                 bg-white border-2 border-border/50 rounded-xl
                 text-primary font-semibold shadow-sm
                 hover:bg-primary/5 hover:border-primary/30 transition-all duration-300
                 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
		>
			{isLoading ? (
				<Loader2 className="size-5 animate-spin text-secondary" />
			) : (
				<>
					<FcGoogle className="size-6 transition-transform group-hover:scale-110" />
					<span className="font-poppins">Continuar con Google</span>
				</>
			)}
		</motion.button>
	);
}
