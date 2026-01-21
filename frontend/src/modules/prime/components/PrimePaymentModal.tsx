'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { StepPrimePayment } from './StepPrimePayment';
import { Sparkles, ShieldCheck, Zap } from 'lucide-react';
import { useAuthStore } from '@/modules/auth/store/authStore';
import { useEffect, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';

interface Props {
	isOpen: boolean;
	onClose: () => void;
}

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export const PrimePaymentModal = ({ isOpen, onClose }: Props) => {
	const { token } = useAuthStore();
	const [clientSecret, setClientSecret] = useState<string | null>(null);

	// Obtenemos el secreto apenas se abre el modal
	useEffect(() => {
		if (isOpen && token) {
			fetch(`${process.env.NEXT_PUBLIC_API_URL}/payment/create-prime-intent`, {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` },
			})
				.then((res) => res.json())
				.then((data) => {
					if (data.clientSecret) setClientSecret(data.clientSecret);
				})
				.catch((err) => console.error('Error obteniendo secret', err));
		}
	}, [isOpen, token]);

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-md p-0 overflow-hidden border-none rounded-[2.5rem] bg-[#FBF9F4]">
				{/* Encabezado con Estilo Prime */}
				<div className="bg-[#5B3C29] p-8 text-white relative overflow-hidden">
					<Sparkles className="absolute top-4 right-4 text-orange-400 opacity-50 animate-pulse" />
					<DialogHeader>
						<div className="flex items-center gap-2 mb-2">
							<div className="bg-orange-400/20 p-1.5 rounded-lg">
								<Zap className="w-4 h-4 text-orange-400 fill-orange-400" />
							</div>
							<span className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-400">Membresía Exclusiva</span>
						</div>
						<DialogTitle className="text-3xl font-black tracking-tighter uppercase leading-none">Inkari Prime</DialogTitle>
					</DialogHeader>

					<div className="mt-4 flex items-center gap-4 text-white/80 text-sm">
						<div className="flex items-center gap-1.5">
							<ShieldCheck className="w-4 h-4 text-emerald-400" />
							<span>Pago Seguro</span>
						</div>
						<div className="h-1 w-1 rounded-full bg-white/30" />
						<span>S/ 29.90 / mes</span>
					</div>
				</div>

				{/* Tu componente de pago inyectado aquí */}
				<div className="p-1">
					{clientSecret ? (
						// ENVOLVEMOS AQUÍ CON EL SECRETO YA LISTO
						<Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'flat' } }}>
							<StepPrimePayment />
						</Elements>
					) : (
						<div className="p-20 text-center">Cargando pasarela...</div>
					)}
				</div>

				{/* Footer sutil */}
				<p className="text-center text-[10px] text-muted-foreground pb-6 px-8 leading-tight">
					Al suscribirte, aceptas los cargos mensuales automáticos. Puedes cancelar tu membresía en cualquier momento desde tu
					perfil.
				</p>
			</DialogContent>
		</Dialog>
	);
};
