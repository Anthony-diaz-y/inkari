'use client';

import { TurnstileWidget, useTurnstile } from '@/shared/ui/turnstile';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { CloudAlert, Coffee, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { sileo } from 'sileo';
import z from 'zod';
import { authenticate } from '../actions/authenticate-user-action';
import { LoginSchema } from '../schemas';

export default function LoginForm() {
	const { token, onSuccess, onError, onExpire } = useTurnstile();
	const [isLoading, setIsLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const router = useRouter();
	const searchParams = useSearchParams();
	const redirect = searchParams.get('redirect') || '/';

	const form = useForm<z.infer<typeof LoginSchema>>({
		resolver: zodResolver(LoginSchema),
		defaultValues: { email: '', password: '' },
	});

	async function onSubmit(data: z.infer<typeof LoginSchema>) {
		if (!token) {
			sileo.error({ title: 'Verificación requerida', description: 'Por favor completa la verificación de seguridad.' });
			return;
		}

		setIsLoading(true);
		const formData = new FormData();
		formData.append('email', data.email);
		formData.append('password', data.password);
		formData.append('turnstileToken', token);

		try {
			const result = await authenticate(formData);
			if (result.success) {
				sileo.success({ title: '¡Bienvenido de nuevo!', description: 'Has iniciado sesión exitosamente.', icon: <Coffee /> });
				router.push(redirect);
			} else {
				sileo.error({ title: 'Error', description: result.errors?.[0] || 'Credenciales inválidas', icon: <Lock /> });
			}
		} catch (error) {
			sileo.error({ title: 'Error', description: 'Error de conexión con el servidor', icon: <CloudAlert /> });
		} finally {
			setIsLoading(false);
		}
	}

	return (
		<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
			<FieldGroup className="space-y-4">
				<Controller
					name="email"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field>
							<FieldLabel className="text-xs font-semibold uppercase tracking-wider text-primary/70">
								Correo Electrónico
							</FieldLabel>
							<div className="relative group">
								<Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-secondary transition-colors" />
								<Input
									{...field}
									placeholder="correo@ejemplo.com"
									className="pl-10 bg-background/50 border-border/50 focus:border-secondary transition-all h-12"
								/>
							</div>
							{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
						</Field>
					)}
				/>

				<Controller
					name="password"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field>
							<FieldLabel className="text-xs font-semibold uppercase tracking-wider text-primary/70">Contraseña</FieldLabel>
							<div className="relative">
								<Lock className="absolute left-3 top-3 size-4 text-muted-foreground" />
								<Input {...field} type={showPassword ? 'text' : 'password'} className="pl-10 pr-10 h-11" placeholder="••••••••" />
								<button
									type="button"
									onClick={() => setShowPassword(!showPassword)}
									className="absolute right-3 top-3 text-muted-foreground hover:text-primary transition-colors"
								>
									{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
								</button>
							</div>
						</Field>
					)}
				/>
			</FieldGroup>

			{/* Turnstile  */}
			<div className="flex justify-center">
				<TurnstileWidget onSuccess={onSuccess} onError={onError} onExpire={onExpire} />
			</div>

			<Button
				type="submit"
				disabled={isLoading || !token}
				className="w-full h-12 text-md font-bold transition-all hover:scale-[1.01] active:scale-[0.98] bg-primary hover:bg-irish text-white cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
			>
				{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Iniciar Sesión'}
			</Button>
		</form>
	);
}
