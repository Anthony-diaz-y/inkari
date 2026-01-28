'use client';
import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, User, CreditCard, Phone, Mail, Lock, EyeOff, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { toast } from 'sonner';
import { RegisterSchema } from '../schemas';
import { register } from '../actions/create-account-action';
import { useRouter } from 'next/navigation';

export default function RegisterForm() {
	const [isLoading, setIsLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const form = useForm({
		resolver: zodResolver(RegisterSchema),
		defaultValues: { name: '', dni: '', phone: '', email: '', password: '', password_confirmation: '' },
	});
	const router = useRouter();

	async function onSubmit(data: any) {
		setIsLoading(true);
		const formData = new FormData();
		Object.entries(data).forEach(([key, value]) => formData.append(key, value as string));

		try {
			const { errors, success } = await register(formData);
			if (errors?.length > 0) {
				errors.forEach((err) => toast.error(err));
				return;
			}
			if (success) {
				toast.success(success);
				router.push('/auth/confirm-account');
			}
		} catch (error) {
			toast.error('Error de conexión');
		} finally {
			setIsLoading(false);
		}
	}

	return (
		<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
			<FieldGroup className="grid grid-cols-1 md:grid-cols-2 gap-4">
				{/* Nombre completo ocupa 2 columnas */}
				<div className="md:col-span-2">
					<Controller
						name="name"
						control={form.control}
						render={({ field, fieldState }) => (
							<Field>
								<FieldLabel>Nombre completo</FieldLabel>
								<div className="relative">
									<User className="absolute left-3 top-3 size-4 text-muted-foreground" />
									<Input {...field} className="pl-10 h-11" placeholder="Juan Pérez" />
								</div>
								{fieldState.invalid && <FieldError errors={[fieldState.error]} />}
							</Field>
						)}
					/>
				</div>

				{/* DNI y Teléfono en una fila */}
				<Controller
					name="dni"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field>
							<FieldLabel>DNI</FieldLabel>
							<div className="relative">
								<CreditCard className="absolute left-3 top-3 size-4 text-muted-foreground" />
								<Input {...field} className="pl-10 h-11" placeholder="77665544" />
							</div>
						</Field>
					)}
				/>

				<Controller
					name="phone"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field>
							<FieldLabel>Celular</FieldLabel>
							<div className="relative">
								<Phone className="absolute left-3 top-3 size-4 text-muted-foreground" />
								<Input {...field} className="pl-10 h-11" placeholder="987..." />
							</div>
						</Field>
					)}
				/>

				{/* Email ocupa 2 columnas */}
				<div className="md:col-span-2">
					<Controller
						name="email"
						control={form.control}
						render={({ field, fieldState }) => (
							<Field>
								<FieldLabel>Correo electrónico</FieldLabel>
								<div className="relative">
									<Mail className="absolute left-3 top-3 size-4 text-muted-foreground" />
									<Input {...field} className="pl-10 h-11" placeholder="correo@ejemplo.com" />
								</div>
							</Field>
						)}
					/>
				</div>

				{/* Contraseñas */}
				<Controller
					name="password"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field>
							<FieldLabel>Contraseña</FieldLabel>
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

				<Controller
					name="password_confirmation"
					control={form.control}
					render={({ field, fieldState }) => (
						<Field>
							<FieldLabel>Confirmar Contraseña</FieldLabel>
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
						</Field>
					)}
				/>
			</FieldGroup>

			<Button
				disabled={isLoading}
				type="submit"
				className="w-full h-12 mt-6 text-lg transition-all hover:scale-[1.01] active:scale-[0.98] bg-primary hover:bg-irish text-white cursor-pointer"
			>
				{isLoading ? <Loader2 className="animate-spin" /> : 'Crear mi cuenta Inkari'}
			</Button>
		</form>
	);
}
