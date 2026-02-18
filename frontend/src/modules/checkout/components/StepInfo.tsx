'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/modules/auth/store/authStore';
import { useCheckoutStore } from '../store/checkoutStore';
import { Button } from '@/components/ui/button';
import { InkariLoading } from '@/shared/ui/InkariLoading';
import { sileo } from 'sileo';
import { authService } from '../services/authService';
import { authenticate } from '@/modules/auth/actions/authenticate-user-action';
import { identifySchema } from '../schemas/auth';
import { CircleAlert, Eye, EyeOff, X } from 'lucide-react';

export function StepInfo() {
	const { setStep, updateFormData, formData } = useCheckoutStore();
	const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
	const [showPassword, setShowPassword] = useState(false);
	const [isLoggingIn, setIsLoggingIn] = useState(false);
	const [isChecking, setIsChecking] = useState(false);
	const [showLogin, setShowLogin] = useState(false);

	const { register, getValues, setValue } = useForm({
		defaultValues: { email: formData.email || '', password: '' },
	});

	// Si ya está logueado, lo mandamos directo al paso de entrega (Paso 3 ahora)
	useEffect(() => {
		if (isAuthenticated) setStep(3);
	}, [isAuthenticated, setStep]);

	const handleNext = async () => {
		const email = getValues('email');
		const result = identifySchema.safeParse({ email });
		if (!result.success)
			return sileo.warning({ title: '¡Vaya!', description: 'Por favor, ingresa un correo válido.', icon: <CircleAlert /> });

		setIsChecking(true);
		try {
			const { exists } = await authService.checkEmailExists(email);
			updateFormData({ email });

			if (exists) {
				setShowLogin(true);
			} else {
				setStep(2);
			}
		} catch (e) {
			sileo.error({
				title: '¡Vaya!',
				description: 'Ocurrió un error al verificar el correo. Por favor, intenta de nuevo.',
				icon: <X />,
			});
		} finally {
			setIsChecking(false);
		}
	};

	const handleLogin = async () => {
		const { email, password } = getValues();
		setIsLoggingIn(true);
		const loginData = new FormData();
		loginData.append('email', email);
		loginData.append('password', password);

		try {
			const res = await authenticate(loginData);
			if (res.success) {
				await checkAuth();
				sileo.success({
					title: '¡Bienvenido de nuevo!',
					description: 'Has iniciado sesión exitosamente. Continuemos con tu pedido.',
				});
				setStep(3);
			} else {
				sileo.error({ title: '¡Vaya!', description: 'Credenciales incorrectas. Por favor, intenta de nuevo.', icon: <X /> });
			}
		} finally {
			setIsLoggingIn(false);
		}
	};

	if (isLoading) return <InkariLoading />;

	return (
		<div className="bg-card p-6 rounded-xl border border-border space-y-6">
			<h3 className="text-xl font-bold text-primary font-poppins">Tu Información</h3>

			{!showLogin ? (
				<div className="space-y-4">
					<input {...register('email')} placeholder="tu@email.com" className="w-full p-3 rounded-lg border bg-background" />
					<Button onClick={handleNext} disabled={isChecking} className="w-full py-6 rounded-full font-bold cursor-pointer">
						{isChecking ? 'Verificando...' : 'Continuar'}
					</Button>
				</div>
			) : (
				<div className="space-y-4 animate-in slide-in-from-bottom-2">
					<p className="text-sm font-medium italic text-secondary">Vuelve a casa, ingresa tu clave:</p>
					<div className="relative">
						<input
							{...register('password')}
							type={showPassword ? 'text' : 'password'}
							placeholder="••••••••"
							className="w-full p-3 rounded-lg border bg-background"
						/>
						<button
							type="button"
							onClick={() => setShowPassword(!showPassword)}
							className="absolute right-3 top-4 text-muted-foreground hover:text-primary transition-colors"
						>
							{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
						</button>
					</div>
					<Button onClick={handleLogin} disabled={isLoggingIn} className="w-full py-6 rounded-full font-bold cursor-pointer">
						Ingresar y Continuar
					</Button>
					<button
						onClick={() => setShowLogin(false)}
						className="text-xs text-muted-foreground w-full text-center hover:underline cursor-pointer"
					>
						Usar otro correo
					</button>
				</div>
			)}
		</div>
	);
}
