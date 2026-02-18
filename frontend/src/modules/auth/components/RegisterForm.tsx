'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, User, CreditCard, Phone, Mail, Lock, EyeOff, Eye, CloudAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { sileo } from 'sileo';
import { TurnstileWidget, useTurnstile } from '@/shared/ui/turnstile';
import { RegisterSchema } from '../schemas';
import { register } from '../actions/create-account-action';
import { useRouter } from 'next/navigation';

export default function RegisterForm() {
	const { token, onSuccess, onError, onExpire } = useTurnstile();
	const [isLoading, setIsLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const form = useForm({
		resolver: zodResolver(RegisterSchema),
		defaultValues: { name: '', dni: '', phone: '', email: '', password: '', password_confirmation: '' },
	});
	const router = useRouter();

	async function onSubmit(data: any) {
		if (!token) {
			sileo.error({ title: 'Verificación requerida', description: 'Por favor completa la verificación de seguridad.' });
			return;
		}

		setIsLoading(true);
		const formData = new FormData();
		Object.entries(data).forEach(([key, value]) => formData.append(key, value as string));
		formData.append('turnstileToken', token);

		try {
			const { errors, success } = await register(formData);
			if (errors && errors.length > 0) {
				const errorMsg = errors[0];
				sileo.error({ title: 'Error', description: errorMsg });

				if (errorMsg.toLowerCase().includes('dni')) form.setError('dni', { type: 'manual', message: errorMsg });
				if (errorMsg.toLowerCase().includes('email') || errorMsg.toLowerCase().includes('correo'))
					form.setError('email', { type: 'manual', message: errorMsg });
				return;
			}
			if (success) {
				sileo.success({
					title: 'Cuenta creada',
					description: 'Tu cuenta ha sido creada exitosamente. Por favor, confirma tu correo electrónico para activar tu cuenta.',
					icon: <User />,
				});
				router.push('/auth/confirm-account');
			}
		} catch (error) {
			sileo.error({ title: 'Error', description: 'Error de conexión con el servidor', icon: <CloudAlert /> });
		} finally {
			setIsLoading(false);
		}
	}

	return (
		<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
			<FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
				{/* Nombre completo */}
				<div className="md:col-span-2">
					<Controller
						name="name"
						control={form.control}
						render={({ field, fieldState }) => (
							<Field invalid={fieldState.invalid}>
								<FieldLabel>Nombre completo</FieldLabel>
								<div className="flex flex-col">
									<div className="relative">
										<User className="absolute left-3 top-3 size-4 text-muted-foreground" />
										<Input {...field} className="pl-10 h-11" placeholder="Juan Pérez" />
									</div>
									<FieldError className="text-left">{fieldState.error?.message}</FieldError>
								</div>
							</Field>
						)}
					/>
				</div>

				{/* DNI */}
				<Controller
					name="dni"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field invalid={fieldState.invalid}>
							<FieldLabel>DNI</FieldLabel>
							<div className="flex flex-col">
								<div className="relative">
									<CreditCard className="absolute left-3 top-3 size-4 text-muted-foreground" />
									<Input {...field} className="pl-10 h-11" placeholder="77665544" />
								</div>
								<FieldError className="text-left">{fieldState.error?.message}</FieldError>
							</div>
						</Field>
					)}
				/>

				{/* Celular */}
				<Controller
					name="phone"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field invalid={fieldState.invalid}>
							<FieldLabel>Celular</FieldLabel>
							<div className="flex flex-col">
								<div className="relative">
									<Phone className="absolute left-3 top-3 size-4 text-muted-foreground" />
									<Input {...field} className="pl-10 h-11" placeholder="987..." />
								</div>
								<FieldError className="text-left">{fieldState.error?.message}</FieldError>
							</div>
						</Field>
					)}
				/>

				{/* Correo electrónico */}
				<div className="md:col-span-2">
					<Controller
						name="email"
						control={form.control}
						render={({ field, fieldState }) => (
							<Field invalid={fieldState.invalid}>
								<FieldLabel>Correo electrónico</FieldLabel>
								<div className="flex flex-col">
									<div className="relative">
										<Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
										<Input {...field} className="pl-10 h-11" placeholder="correo@ejemplo.com" />
									</div>
									<FieldError className="text-left">{fieldState.error?.message}</FieldError>
								</div>
							</Field>
						)}
					/>
				</div>

				{/* Contraseña */}
				<Controller
					name="password"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field invalid={fieldState.invalid}>
							<FieldLabel>Contraseña</FieldLabel>
							<div className="flex flex-col">
								<div className="relative">
									<Lock className="absolute left-3 top-3 size-4 text-muted-foreground" />
									<Input
										{...field}
										type={showPassword ? 'text' : 'password'}
										className="pl-10 pr-10 h-11"
										placeholder="••••••••"
									/>
									<button
										type="button"
										onClick={() => setShowPassword(!showPassword)}
										className="absolute right-3 top-3 text-muted-foreground hover:text-primary transition-colors"
									>
										{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
									</button>
								</div>
								<FieldError className="text-left">{fieldState.error?.message}</FieldError>
							</div>
						</Field>
					)}
				/>

				{/* Confirmar Contraseña */}
				<Controller
					name="password_confirmation"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field invalid={fieldState.invalid}>
							<FieldLabel>Confirmar Contraseña</FieldLabel>
							<div className="flex flex-col">
								<div className="relative">
									<Lock className="absolute left-3 top-3 size-4 text-muted-foreground" />
									<Input
										{...field}
										type={showConfirmPassword ? 'text' : 'password'}
										className="pl-10 pr-10 h-11"
										placeholder="••••••••"
									/>
									<button
										type="button"
										onClick={() => setShowConfirmPassword(!showConfirmPassword)}
										className="absolute right-3 top-3 text-muted-foreground hover:text-primary transition-colors"
									>
										{showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
									</button>
								</div>
								<FieldError className="text-left">{fieldState.error?.message}</FieldError>
							</div>
						</Field>
					)}
				/>
			</FieldGroup>

			{/* Turnstile */}
			<div className="flex justify-center pt-1">
				<TurnstileWidget onSuccess={onSuccess} onError={onError} onExpire={onExpire} />
			</div>

			<Button
				disabled={isLoading || !token}
				type="submit"
				className="w-full h-12 mt-2 text-lg transition-all hover:scale-[1.01] active:scale-[0.98] bg-primary hover:bg-irish text-white cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
			>
				{isLoading ? (
					<>
						<Loader2 className="mr-2 h-4 w-4 animate-spin" />
						Procesando...
					</>
				) : (
					'Crear mi cuenta Inkari'
				)}
			</Button>
		</form>
	);
}
