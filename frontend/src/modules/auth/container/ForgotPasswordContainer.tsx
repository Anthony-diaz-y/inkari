'use client';
import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { sileo } from 'sileo';
import { useRouter, useSearchParams } from 'next/navigation';

import { forgotPasswordAction, resetPasswordAction } from '../actions/forgot-password-actions';
import RequestResetStep from '../components/forgot-password/RequestResetStep';
import VerifyTokenStep from '../components/forgot-password/VerifyTokenStep'; // Importamos el nuevo componente
import NewPasswordStep from '../components/forgot-password/NewPasswordStep';
import { X } from 'lucide-react';

export default function ForgotPasswordContainer() {
	const [mounted, setMounted] = useState(false);
	const [step, setStep] = useState(1);
	const [token, setToken] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();

	const searchParams = useSearchParams();

	// Solución para errores de hidratación
	useEffect(() => {
		setMounted(true);
		const tokenParam = searchParams.get('token');
		if (tokenParam) {
			setToken(tokenParam);
			// Saltamos directamente al paso 3
			setStep(3);
			sileo.success({
				title: '¡Bienvenido de nuevo!',
				description: 'Parece que ya tienes un código de seguridad. Vamos directo a actualizar tu contraseña.',
			});
		}
	}, [searchParams]);

	const handleRequestEmail = async (userEmail: string) => {
		setIsLoading(true);
		const res = await forgotPasswordAction(userEmail);
		setIsLoading(false);

		if (res.error) {
			sileo.error({ title: '¡Vaya!', description: res.error, icon: <X /> });
		} else {
			sileo.success({ title: '¡Listo!', description: 'Un código de seguridad ha sido enviado a tu correo.' });
			setStep(2);
		}
	};

	const handleTokenComplete = (val: string) => {
		setToken(val);
		setStep(3);
	};

	const handleReset = async (password: string) => {
		setIsLoading(true);
		const res = await resetPasswordAction(token, password);
		setIsLoading(false);

		if (res.error) {
			sileo.error({ title: '¡Vaya!', description: res.error, icon: <X /> });
		} else {
			sileo.success({
				title: '¡Contraseña actualizada!',
				description: 'Tu contraseña ha sido restablecida exitosamente. Ahora puedes iniciar sesión con tu nueva contraseña.',
			});
			router.push('/auth/login');
		}
	};

	// Si no está montado, devolvemos un placeholder o null para evitar mismatch
	if (!mounted) return <div className="min-h-[400px]" />;

	return (
		<div className="w-full max-w-md mx-auto p-4">
			<AnimatePresence mode="wait">
				{step === 1 && <RequestResetStep onNext={handleRequestEmail} isLoading={isLoading} />}

				{step === 2 && <VerifyTokenStep onComplete={handleTokenComplete} />}

				{step === 3 && <NewPasswordStep onSubmit={handleReset} isLoading={isLoading} />}
			</AnimatePresence>
		</div>
	);
}
