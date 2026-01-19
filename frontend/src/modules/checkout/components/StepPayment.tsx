'use client';

import { useAuthStore } from '@/modules/auth/store/authStore';
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { ChevronLeft, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { useCheckoutStore } from '../store/checkoutStore';

export function StepPayment() {
	const stripe = useStripe();
	const elements = useElements();
	const router = useRouter();

	// Traemos el token desde el Auth Store
	const { token } = useAuthStore();
	const { formData, setStep, setOrderResult } = useCheckoutStore();
	const [isProcessing, setIsProcessing] = useState(false);

	const handlePayment = async () => {
		if (!stripe || !elements || isProcessing) return;

		setIsProcessing(true);
		const toastId = toast.loading('Procesando tu pedido en Inkari...');

		try {
			const checkoutBody = {
				customer: {
					name: formData.name || 'Cliente Inkari',
					email: formData.email || '',
					phone: formData.phone || '',
					address: formData.pickupAddress || 'Recojo en tienda',
				},
				items: [{ productId: 2, quantity: 1, sizeId: null, customizations: [] }],
				couponCode: formData.couponCode,
				notes: formData.notes || '',
			};

			const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payment/create-intent`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					// Si el token existe se envía.
					// Si no existe, el backend entra en modo "Invitado".
					...(token && { Authorization: `Bearer ${token}` }),
				},
				body: JSON.stringify(checkoutBody),
			});

			const data = await response.json();

			if (!response.ok) {
				// Si el backend dice que el correo ya existe, es porque el token no llegó o es inválido
				throw new Error(data.error || 'Error al procesar la orden');
			}

			const result = await stripe.confirmCardPayment(data.clientSecret, {
				payment_method: {
					card: elements.getElement(CardElement)!,
					billing_details: {
						email: formData.email,
						name: formData.name || '',
					},
				},
			});

			if (result.error) {
				toast.error(result.error.message, { id: toastId });
			} else if (result.paymentIntent.status === 'succeeded') {
				toast.success('¡Pago exitoso! Disfruta tu café.', { id: toastId });

				// Guardamos el resultado en el store para la página de success
				setOrderResult({
					orderNumber: data.orderNumber,
					isNewUser: data.isNewUser,
					tempPassword: data.tempPassword,
				});

				router.push('/ecommerce/checkout/success');
			}
		} catch (error: any) {
			toast.error(error.message, { id: toastId });
		} finally {
			setIsProcessing(false);
		}
	};

	return (
		<div className="space-y-6 animate-in fade-in duration-500">
			<div className="bg-card p-6 rounded-xl border border-border shadow-sm">
				<div className="flex items-center gap-2 mb-6">
					<Lock className="w-5 h-5 text-secondary" />
					<h3 className="text-xl font-bold text-primary font-poppins">Pago Seguro</h3>
				</div>

				{/* Mini Resumen de Confirmación */}
				<div className="mb-6 p-4 bg-muted/20 rounded-lg border-l-4 border-secondary space-y-2">
					<p className="text-xs font-bold text-primary uppercase tracking-wider">Confirmar entrega</p>
					<p className="text-sm text-foreground">
						<strong>Recojo en:</strong> {formData.pickupStoreName || 'Sede principal'}
					</p>
					<p className="text-sm text-foreground">
						<strong>A nombre de:</strong> {formData.name || formData.email}
					</p>
				</div>

				<div className="p-4 border border-border rounded-lg bg-white mb-8 shadow-inner">
					<CardElement
						options={{
							style: {
								base: {
									fontSize: '16px',
									color: '#2d1f14',
									fontFamily: 'Poppins, sans-serif',
									'::placeholder': { color: '#aab7c4' },
								},
							},
						}}
					/>
				</div>

				<div className="flex flex-col gap-4">
					<button
						disabled={isProcessing}
						onClick={handlePayment}
						className="w-full bg-primary text-white py-4 rounded-full font-bold shadow-lg active:scale-95 transition-all disabled:opacity-50"
					>
						{isProcessing ? 'Procesando...' : 'Confirmar y Pagar S/ 40.00'}
					</button>

					{/* BOTÓN VOLVER IMPLEMENTADO */}
					<button
						type="button"
						onClick={() => setStep(2)}
						className="flex items-center justify-center gap-2 text-muted-foreground hover:text-primary transition-colors text-sm font-bold"
					>
						<ChevronLeft size={18} />
						Cambiar punto de recojo
					</button>
				</div>
			</div>

			<p className="text-[10px] text-center text-muted-foreground px-10">
				Tus datos de pago son procesados de forma segura por Stripe. Inkari no almacena la información de tu tarjeta.
			</p>
		</div>
	);
}
