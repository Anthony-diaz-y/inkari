'use client';

import { useForm } from 'react-hook-form';
import { useCheckoutStore } from '../store/checkoutStore';
import { Button } from '@/components/ui/button';
import { sileo } from 'sileo';
import { guestSchema } from '../schemas/auth';
import { CircleAlert, Sparkles } from 'lucide-react';

export function StepGuest() {
	const { setStep, updateFormData, formData } = useCheckoutStore();

	const { register, handleSubmit } = useForm({
		defaultValues: {
			name: formData.name || '',
			phone: formData.phone || '',
		},
	});

	const onSubmit = (data: any) => {
		const result = guestSchema.safeParse(data);
		if (!result.success)
			return sileo.warning({
				title: '¡Vaya!',
				description: 'Por favor, completa todos los campos correctamente.',
				icon: <CircleAlert />,
			});

		updateFormData(data);
		setStep(3); // Vamos a Entrega
	};

	return (
		<div className="bg-card p-6 rounded-xl border border-border space-y-6 animate-in fade-in duration-300">
			<div className="space-y-1">
				<h3 className="text-xl font-bold text-primary font-poppins">Datos de contacto</h3>
				<p className="text-xs text-secondary font-black uppercase flex gap-2 items-center">
					<Sparkles size={14} /> Comprando como invitado
				</p>
			</div>

			<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
				<div>
					<label className="text-sm font-medium mb-1 block">Nombre Completo</label>
					<input {...register('name')} placeholder="Juan Pérez" className="w-full p-3 rounded-lg border bg-background" />
				</div>
				<div>
					<label className="text-sm font-medium mb-1 block">Teléfono / WhatsApp</label>
					<input {...register('phone')} placeholder="987 654 321" className="w-full p-3 rounded-lg border bg-background" />
				</div>

				<div className="flex gap-3 pt-2 items-center">
					<Button
						type="button"
						variant="outline"
						onClick={() => setStep(1)}
						className="flex-1 py-6 cursor-pointer transition-colors rounded-full"
					>
						Atrás
					</Button>
					<Button type="submit" className="flex-[2] py-6 rounded-full cursor-pointer font-bold">
						Continuar
					</Button>
				</div>
			</form>
		</div>
	);
}
