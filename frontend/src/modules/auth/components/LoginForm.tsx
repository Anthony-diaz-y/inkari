'use client';

import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { Coffee, Loader2, Lock, Mail } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import z from 'zod';
import { authenticate } from '../actions/authenticate-user-action';
import { LoginSchema } from '../schemas';

export default function LoginForm() {
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();
	const searchParams = useSearchParams();
	const callbackUrl = searchParams.get('callbackUrl') || '/';

	const form = useForm<z.infer<typeof LoginSchema>>({
		resolver: zodResolver(LoginSchema),
		defaultValues: { email: '', password: '' },
	});

	async function onSubmit(data: z.infer<typeof LoginSchema>) {
		setIsLoading(true);
		const formData = new FormData();
		formData.append('email', data.email);
		formData.append('password', data.password);

		try {
			const result = await authenticate(formData);
			if (result.success) {
				toast.success('Autenticación exitosa', { icon: Coffee });
				// Mas adelante redirigir a la pagina que el usuario intento acceder antes de loguearse
				// o al home
				router.push(callbackUrl);
			} else {
				toast.error('Credenciales inválidas');
			}
		} catch (error) {
			toast.error('Error de conexión');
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
							<div className="flex justify-between items-center">
								<FieldLabel className="text-xs font-semibold uppercase tracking-wider text-primary/70">Contraseña</FieldLabel>
								{/* <Link href="#" className="text-xs text-secondary hover:underline">
									¿Olvidaste tu clave?
								</Link> */}
							</div>
							<div className="relative group">
								<Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-secondary transition-colors" />
								<Input
									{...field}
									type="password"
									placeholder="••••••••"
									className="pl-10 bg-background/50 border-border/50 focus:border-secondary transition-all h-12"
								/>
							</div>
							{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
						</Field>
					)}
				/>
			</FieldGroup>

			<Button
				type="submit"
				disabled={isLoading}
				className="w-full h-12 text-md font-bold transition-all hover:scale-[1.01] active:scale-[0.98] bg-primary hover:bg-irish text-white cursor-pointer"
			>
				{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Iniciar Sesión'}
			</Button>
		</form>
	);
}
