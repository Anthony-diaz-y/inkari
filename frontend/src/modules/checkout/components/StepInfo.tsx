'use client';

import { useAuthStore } from '@/modules/auth/store/authStore';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCheckoutStore } from '../store/checkoutStore';
import { InkariLoading } from '@/shared/ui/InkariLoading';

const schema = z.object({
	email: z.string().email('Email inválido'),
	phone: z.string().min(9, 'Teléfono inválido'),
	name: z.string().min(2, 'Nombre requerido'),
});

export function StepInfo() {
	const { setStep, updateFormData, formData, resetCheckout } = useCheckoutStore();
	const { user, isAuthenticated, checkAuth, isLoading } = useAuthStore();

	const {
		register,
		handleSubmit,
		reset, // Usamos reset para cargar datos de golpe
		formState: { errors },
	} = useForm({
		resolver: zodResolver(schema),
		defaultValues: formData,
	});

	// Asegurar que tenemos la info del usuario al montar
	useEffect(() => {
		checkAuth();
	}, [checkAuth]);

	// Sincronizar datos del usuario con el formulario
	useEffect(() => {
		if (isAuthenticated && user) {
			reset({
				name: user.name || '',
				email: user.email || '',
				phone: user.phone || formData.phone || '',
			});
		}
	}, [isAuthenticated, user, reset, formData.phone]);

	useEffect(() => {
		// Si el usuario se desloguea, limpiamos los campos del formulario de React Hook Form
		if (!isLoading && !isAuthenticated) {
			reset({
				name: '',
				email: '',
				phone: '',
			});
		}
	}, [isAuthenticated, isLoading, reset]);

	useEffect(() => {
		// Si el usuario se desloga, limpiar el formulario
		if (!isLoading && !isAuthenticated && formData.email !== '') {
			resetCheckout();
			reset({ email: '', phone: '', name: '' });
		}
	}, [isAuthenticated, isLoading, resetCheckout, reset]);

	const onSubmit = (data: any) => {
		updateFormData(data);
		setStep(2);
	};

	if (isLoading)
		return (
			<div className="min-h-[60vh] flex items-center justify-center">
				<InkariLoading />
			</div>
		);

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="bg-card p-6 rounded-xl border border-border animate-in slide-in-from-right duration-300"
		>
			<div className="mb-6">
				<h3 className="text-xl font-bold text-primary font-poppins">Tu Información</h3>
				{isAuthenticated ? (
					<p className="text-xs text-secondary font-medium mt-1">
						Sesión iniciada como: <span className="font-bold">{user?.name}</span>
					</p>
				) : (
					<p className="text-xs text-muted-foreground mt-1 italic">Comprando como invitado</p>
				)}
			</div>

			<div className="space-y-4">
				{/* Usamos readOnly en lugar de disabled para que react-hook-form capture el valor */}
				<div>
					<label className="text-sm font-medium mb-1 block text-foreground">Nombre Completo</label>
					<input
						{...register('name')}
						readOnly={isAuthenticated}
						placeholder="Juan Pérez"
						className={`w-full p-3 rounded-lg border outline-none transition-all ${
							errors.name ? 'border-destructive' : 'border-border focus:ring-2 focus:ring-secondary'
						} ${isAuthenticated ? 'bg-muted/30 cursor-default opacity-80' : ''}`}
					/>
					{errors.name && <p className="text-destructive text-xs mt-1">{errors.name.message as string}</p>}
				</div>

				<div>
					<label className="text-sm font-medium mb-1 block text-foreground">Correo Electrónico</label>
					<input
						{...register('email')}
						readOnly={isAuthenticated}
						className={`w-full p-3 rounded-lg border outline-none transition-all ${
							errors.email ? 'border-destructive' : 'border-border focus:ring-2 focus:ring-secondary'
						} ${isAuthenticated ? 'bg-muted/30 cursor-default opacity-80' : ''}`}
					/>
					{errors.email && <p className="text-destructive text-xs mt-1">{errors.email.message as string}</p>}
				</div>

				<div>
					<label className="text-sm font-medium mb-1 block text-foreground">Teléfono / WhatsApp</label>
					<input
						{...register('phone')}
						placeholder="987 654 321"
						className={`w-full p-3 rounded-lg border outline-none transition-all ${
							errors.phone ? 'border-destructive' : 'border-border focus:ring-2 focus:ring-secondary'
						}`}
					/>
					{errors.phone && <p className="text-destructive text-xs mt-1">{errors.phone.message as string}</p>}
				</div>

				<button
					type="submit"
					className="w-full bg-primary hover:bg-primary/90 text-white py-4 rounded-full font-bold shadow-lg active:scale-95 transition-all mt-4"
				>
					Continuar a la entrega
				</button>
			</div>
		</form>
	);
}
