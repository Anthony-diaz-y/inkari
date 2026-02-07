'use client';
import { useCheckoutStore } from './store/checkoutStore';
import dynamic from 'next/dynamic';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { OrderSummary, StepInfo, StepPayment } from './components';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { useEffect, useState } from 'react';
import { useCartStore } from '../cart/store/cartStore';
import { useAuthStore } from '../auth/store/authStore';
import { StepGuest } from './components/StepGuest';

const StepShipping = dynamic(() => import('./components/StepShipping').then((mod) => mod.StepShipping), {
	ssr: false,
	loading: () => (
		<div className="h-96 flex items-center justify-center bg-card rounded-xl border border-dashed border-border text-muted-foreground">
			Cargando mapa de locales...
		</div>
	),
});

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function CheckoutContainer() {
	const { step, formData, setStep, resetCheckout } = useCheckoutStore();
	const { getSubtotal } = useCartStore();
	const { isAuthenticated, isLoading, checkAuth } = useAuthStore();

	// Asegurar que tenemos la info del usuario al montar
	useEffect(() => {
		checkAuth();
	}, [checkAuth]);

	// Hydration fix para evitar errores de servidor/cliente
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);

	useEffect(() => {
		if (!isLoading) {
			// Si NO está autenticado
			if (!isAuthenticated) {
				// 1. Si está en pasos de pago/entrega pero no hay email en el store, regresarlo.
				if (step > 2 && !formData.email) {
					resetCheckout();
					setStep(1);
				}
				// 💡 Quitamos la condición de (formData.email !== '') que te estaba reseteando.
			}
		}
	}, [isAuthenticated, isLoading, step, formData.email, resetCheckout, setStep]);

	// 1. Calculamos el monto real para Stripe (en céntimos)
	const subtotal = getSubtotal();
	const discount = formData.couponDiscount || 0;
	// Stripe no acepta montos menores a 1 sol (o el equivalente en céntimos)
	const totalAmount = Math.max(1, Math.round((subtotal - discount) * 100));

	// 2. Definimos las opciones del grupo de Elementos
	const options = useMemo(() => ({
	    mode: 'payment' as const,
	    amount: totalAmount,
	    currency: 'pen',
	    appearance: {
	        theme: 'flat' as const,
	        variables: {
	            colorPrimary: '#5e3e2b', // Tu color Irish
					colorBackground: '#ffffff',
					colorText: '#2d1f14',
					borderRadius: '16px',
					fontFamily: 'Poppins, sans-serif',
	        },
	    },
	}), [totalAmount]);

	const stepsLabels = ['Información', 'Entrega', 'Pago'];

	if (!mounted) return null;

	return (
		<Elements stripe={stripePromise} options={options}>
			<div className="min-h-screen bg-background">
				{/* Header */}
				<header className="flex items-center p-4 border-b border-border bg-card">
					<Link href="/ecommerce/cart" className="p-2 hover:bg-muted rounded-full transition-colors">
						<ArrowLeft className="w-6 h-6 text-primary" />
					</Link>
					<div className="flex-1 flex flex-col items-center pr-10">
						<h1 className="text-xl font-poppins font-bold text-foreground">Finalizar Pedido</h1>
						{/* Progress Bar */}
						<div className="flex items-center gap-2 mt-2">
							{stepsLabels.map((label, index) => {
								// index 0 = Información (Pasos 1 y 2)
								// index 1 = Entrega (Paso 3)
								// index 2 = Pago (Paso 4)
								const isActive =
									(index === 0 && (step === 1 || step === 2)) || (index === 1 && step === 3) || (index === 2 && step === 4);

								return (
									<div key={label} className="flex items-center">
										<div
											className={`h-2 w-8 rounded-full transition-colors duration-500 ${isActive ? 'bg-secondary' : 'bg-border'}`}
										/>
									</div>
								);
							})}
						</div>
					</div>
				</header>

				<main className="max-w-4xl mx-auto p-6 grid grid-cols-1 md:grid-cols-5 gap-8">
					<div className="md:col-span-3 space-y-6">
						{step === 1 && <StepInfo />}
						{step === 2 && <StepGuest />}
						{step === 3 && <StepShipping />}
						{step === 4 && <StepPayment />}
					</div>

					{/* Resumen de Orden Lateral*/}
					<aside className="md:col-span-2">
						<OrderSummary />
					</aside>
				</main>
			</div>
		</Elements>
	);
}
