'use client';
import { useElements, useStripe, PaymentElement } from '@stripe/react-stripe-js';
import { Timer } from 'lucide-react';
import { useState } from 'react';
import { sileo } from 'sileo';

export function StepPrimePayment() {
	const stripe = useStripe();
	const elements = useElements();
	const [isProcessing, setIsProcessing] = useState(false);

	// const handlePrimeSubscription = async () => {
	// 	// Al estar dentro de <Elements>, stripe y elements ya están disponibles
	// 	if (!stripe || !elements || isProcessing) return;

	// 	setIsProcessing(true);
	// 	const toastId = toast.loading('Activando tu membresía Inkari Prime...');

	// 	try {
	// 		// 1. Validar datos del PaymentElement localmente
	// 		const { error: submitError } = await elements.submit();
	// 		if (submitError) {
	// 			toast.error(submitError.message, { id: toastId });
	// 			setIsProcessing(false);
	// 			return;
	// 		}

	// 		// 2. Confirmar el pago.
	// 		// Stripe usará automáticamente el clientSecret que le pasamos al padre <Elements>
	// 		const { error } = await stripe.confirmPayment({
	// 			elements,
	// 			confirmParams: {
	// 				return_url: `${window.location.origin}/client/prime`,
	// 			},
	// 			redirect: 'if_required',
	// 		});

	// 		if (error) {
	// 			toast.error(error.message, { id: toastId });
	// 		} else {
	// 			toast.success('¡Bienvenido a Inkari Prime!', { id: toastId });
	// 			window.location.href = '/client/prime';
	// 		}
	// 	} catch (err: any) {
	// 		toast.error('Error en el proceso de pago', { id: toastId });
	// 	} finally {
	// 		setIsProcessing(false);
	// 	}
	// };

	const handlePrimeSubscription = async () => {
		if (!stripe || !elements || isProcessing) return;

		setIsProcessing(true);

		// Definimos la lógica asíncrona
		const processSubscription = async () => {
			// Validar el formulario de Stripe
			const { error: submitError } = await elements.submit();
			if (submitError) throw new Error(submitError.message);

			// Confirmar el pago
			const { error } = await stripe.confirmPayment({
				elements,
				confirmParams: {
					return_url: `${window.location.origin}/client/prime`,
				},
				redirect: 'if_required',
			});

			if (error) throw new Error(error.message);

			return true;
		};

		// Ejecutamos con Sileo
		sileo.promise(processSubscription(), {
			loading: {
				title: 'Activando Inkari Prime',
				icon: <Timer />,
			},
			success: () => {
				setTimeout(() => {
					window.location.href = '/client/prime';
				}, 1500);

				return {
					title: '¡Bienvenido a la familia!',
					description: 'Tu membresía Inkari Prime ya está activa.',
				};
			},
			error: (err: any) => {
				setIsProcessing(false);
				return {
					title: 'No se pudo activar',
					description: err.message || 'Error en el proceso de pago',
				};
			},
		});
	};

	return (
		<div className="p-6 md:p-8 space-y-6">
			<div className="space-y-2">
				<label className="text-[10px] font-black text-[#8B6C5B] uppercase ml-2 tracking-widest">Información de Tarjeta</label>
				<div className="p-4 border border-[#E1CEB2] rounded-2xl bg-white shadow-inner">
					<PaymentElement options={{ layout: 'tabs' }} />
				</div>
			</div>

			<button
				onClick={handlePrimeSubscription}
				disabled={isProcessing}
				className="w-full bg-[#5B3C29] text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-[#5B3C29]/20 active:scale-[0.98] transition-all disabled:opacity-50 hover:bg-[#4A3121] flex items-center justify-center gap-2"
			>
				{isProcessing ? 'Procesando...' : 'Activar mi Membresía'}
			</button>
		</div>
	);
}
