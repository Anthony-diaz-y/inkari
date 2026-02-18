'use client';

import { TurnstileWidget, useTurnstile } from '@/shared/ui/turnstile';
import { useAuthStore } from '@/modules/auth/store/authStore';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { ChevronLeft, Coffee, Lock, ShieldCheck, Timer } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { sileo } from 'sileo';
import { useCheckoutStore } from '../store/checkoutStore';
import { useCartStore } from '@/modules/cart/store/cartStore';
import { verifyTurnstileForPayment } from '../actions/payment-actions';

export function StepPayment() {
	const stripe = useStripe();
	const elements = useElements();
	const router = useRouter();

	const { token, isAuthenticated, checkAuth } = useAuthStore();
	const { formData, setStep, setOrderResult, updateFormData } = useCheckoutStore();
	const { items, getSubtotal, clearCart } = useCartStore();
	const { token: turnstileToken, onSuccess, onError, onExpire } = useTurnstile();

	useEffect(() => {
		checkAuth();
	}, []);

	const [isProcessing, setIsProcessing] = useState(false);

	const subtotal = getSubtotal();
	const discount = formData.couponDiscount || 0;
	const amountToPay = Math.max(0, subtotal - discount);

	const handlePayment = async () => {
		if (!stripe || !elements) return;

		if (!turnstileToken) {
			sileo.error({ title: 'Verificación requerida', description: 'Por favor completa la verificación de seguridad.' });
			return;
		}

		const paymentElement = elements.getElement(PaymentElement);
		if (!paymentElement) {
			sileo.error({ title: '¡Vaya!', description: 'El formulario de pago no se ha cargado correctamente.', icon: <Lock /> });
			return;
		}

		setIsProcessing(true);

		const processPaymentLogic = async () => {
			const { success: turnstileOk, error: turnstileError } = await verifyTurnstileForPayment(turnstileToken);
			if (!turnstileOk) throw new Error(turnstileError || 'Verificación de seguridad fallida');

			// Validar formulario de Stripe
			const { error: submitError } = await elements.submit();
			if (submitError) throw new Error(submitError.message);

			// Crear el Intent en el backend
			const checkoutBody = {
				customer: {
					name: formData.name || 'Cliente Inkari',
					email: formData.email || '',
					phone: formData.phone || '',
					address: formData.pickupAddress || 'Recojo en tienda',
				},
				items: items.map((item) => ({
					productId: item.productId,
					quantity: item.quantity,
					sizeId: item.sizeId,
					customizations: item.customizations.map((c: any) => c.optionId),
				})),
				couponCode: formData.couponCode,
				notes: formData.notes || '',
			};

			const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payment/create-intent`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					...(token && { Authorization: `Bearer ${token}` }),
				},
				body: JSON.stringify(checkoutBody),
				credentials: 'include',
			});

			const data = await response.json();

			if (!response.ok) {
				if (data.error === 'El correo ya está registrado. Por favor inicia sesión.') setStep(1);
				throw new Error(data.error || 'Error al procesar la orden');
			}

			// Confirmar con Stripe
			const { error: stripeError } = await stripe.confirmPayment({
				elements,
				clientSecret: data.clientSecret,
				confirmParams: {
					return_url: `${window.location.origin}/ecommerce/checkout/success`,
					payment_method_data: { billing_details: { email: formData.email, name: formData.name || '' } },
				},
				redirect: 'if_required',
			});

			if (stripeError) throw new Error(stripeError.message);

			return data;
		};

		sileo.promise(processPaymentLogic(), {
			position: 'top-center',
			loading: { title: 'Procesando tu pedido en Inkari...', icon: <Timer /> },
			success: (data) => {
				setOrderResult({
					orderNumber: data.orderNumber,
					isNewUser: data.isNewUser,
					tempPassword: data.tempPassword,
				});
				updateFormData({ phone: '', notes: '', couponCode: null, couponDiscount: 0 });
				clearCart();
				router.push('/ecommerce/checkout/success');
				return { title: '¡Pago exitoso!', description: 'Disfruta tu café. Tu orden ha sido procesada.', icon: <Coffee /> };
			},
			error: (err: any) => {
				setIsProcessing(false);
				return err.message || 'Hubo un problema con el pago';
			},
		});
		setIsProcessing(false);
	};

	if (!stripe || !elements) {
		return (
			<div className="bg-card p-12 rounded-[2rem] border border-border shadow-sm flex flex-col items-center justify-center space-y-4 animate-pulse">
				<div className="w-12 h-12 border-4 border-reno/20 border-t-reno rounded-full animate-spin" />
				<p className="text-irish font-bold uppercase tracking-widest text-xs">Preparando conexión segura...</p>
			</div>
		);
	}

	return (
		<div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
			<div className="bg-card p-8 rounded-[2rem] border border-border shadow-sm">
				<div className="flex items-center justify-between mb-8">
					<div className="flex items-center gap-2">
						<Lock className="w-5 h-5 text-reno" />
						<h3 className="text-xl font-black text-irish font-poppins uppercase tracking-tight">Pago Seguro</h3>
					</div>
					<ShieldCheck className="w-8 h-8 text-emerald-500/20" />
				</div>

				{/* Resumen */}
				<div className="mb-8 p-5 bg-spanish/10 rounded-2xl border-l-4 border-reno space-y-3">
					<p className="text-[10px] font-black text-beaver uppercase tracking-[0.2em]">Detalles de Entrega</p>
					<div className="grid grid-cols-1 gap-1">
						<p className="text-sm text-foreground">
							<span className="font-bold text-irish">Punto de recojo:</span> {formData.pickupStoreName || 'Sede principal'}
						</p>
						<p className="text-sm text-foreground">
							<span className="font-bold text-irish">Cliente:</span> {formData.name || formData.email}
						</p>
					</div>
				</div>

				{/* Stripe Card Input */}
				<div className="space-y-2 mb-6">
					<label className="text-[10px] font-black text-beaver uppercase ml-2 tracking-widest">Datos de tarjeta</label>
					<div className="p-4 border border-border rounded-2xl bg-white shadow-inner focus-within:ring-2 focus-within:ring-reno/20 transition-all">
						<PaymentElement options={{ layout: 'tabs' }} />
					</div>
				</div>

				{/* Turnstile */}
				<div className="flex justify-center mb-6">
					<TurnstileWidget onSuccess={onSuccess} onError={onError} onExpire={onExpire} />
				</div>

				<div className="flex flex-col gap-5">
					<button
						disabled={isProcessing || items.length === 0 || !turnstileToken}
						onClick={handlePayment}
						className="w-full bg-irish text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-irish/20 active:scale-[0.98] transition-all disabled:opacity-50 hover:bg-irish/95 flex items-center justify-center gap-2"
					>
						{isProcessing ? (
							<>
								<span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
								Procesando...
							</>
						) : (
							`Pagar S/ ${amountToPay.toFixed(2)}`
						)}
					</button>

					<button
						type="button"
						onClick={() => setStep(3)}
						className="flex items-center justify-center gap-2 text-beaver hover:text-irish transition-colors text-xs font-black uppercase tracking-widest"
					>
						<ChevronLeft size={16} />
						Volver a selección de tienda
					</button>
				</div>
			</div>

			<div className="flex flex-col items-center gap-2 px-10">
				<p className="text-[9px] text-center text-muted-foreground leading-tight italic">
					Encriptación de 256 bits. Al confirmar, autorizas el cargo a tu tarjeta para procesar tu orden en Inkari.
				</p>
			</div>
		</div>
	);
}
