'use client';
import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

import { forgotPasswordAction, resetPasswordAction } from '../actions/forgot-password-actions';
import RequestResetStep from '../components/forgot-password/RequestResetStep';
import VerifyTokenStep from '../components/forgot-password/VerifyTokenStep'; // Importamos el nuevo componente
import NewPasswordStep from '../components/forgot-password/NewPasswordStep';

export default function ForgotPasswordContainer() {
	const [mounted, setMounted] = useState(false);
	const [step, setStep] = useState(1);
	const [email, setEmail] = useState('');
	const [token, setToken] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();

	// Solución para errores de hidratación
	useEffect(() => {
		setMounted(true);
	}, []);

	const handleRequestEmail = async (userEmail: string) => {
		setIsLoading(true);
		const res = await forgotPasswordAction(userEmail);
		setIsLoading(false);

		if (res.error) {
			toast.error(res.error);
		} else {
			setEmail(userEmail);
			toast.success('Instrucciones enviadas a tu correo electrónico.');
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
			toast.error(res.error);
		} else {
			toast.success('Contraseña actualizada. ¡Huele a éxito!');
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
