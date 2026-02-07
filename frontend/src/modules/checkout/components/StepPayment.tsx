'use client';

import { useAuthStore } from '@/modules/auth/store/authStore';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { ChevronLeft, Lock, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useCheckoutStore } from '../store/checkoutStore';
import { useCartStore } from '@/modules/cart/store/cartStore';

export function StepPayment() {
	const stripe = useStripe();
	const elements = useElements();
	const router = useRouter();

	const { token, isAuthenticated, checkAuth } = useAuthStore();
	const { formData, setStep, setOrderResult, updateFormData } = useCheckoutStore();
	const { items, getSubtotal, clearCart } = useCartStore();

	useEffect(() => {
		checkAuth();
	}, []);

	// *!RESOLVER: Si el usuario no está autenticado, lo regresamos al paso 1 para que inicie sesión o continúe como invitado.
	// useEffect(() => {
	// 	if (!isAuthenticated) {
	// 		setStep(1);
	// 	}
	// }, [isAuthenticated, setStep]);

	const [isProcessing, setIsProcessing] = useState(false);

	const subtotal = getSubtotal();
	const discount = formData.couponDiscount || 0;
	const amountToPay = Math.max(0, subtotal - discount);

	const handlePayment = async () => {
		// 1. Verificación de inicialización
		if (!stripe || !elements) {
			console.error('Stripe no ha inicializado');
			return;
		}

		// 2. IMPORTANTE: Asegúrate de que el elemento de pago esté montado
		const paymentElement = elements.getElement(PaymentElement);
		if (!paymentElement) {
			toast.error('El formulario de pago se está cargando. Reintenta en un segundo.');
			return;
		}

		setIsProcessing(true);
		const toastId = toast.loading('Procesando tu pedido en Inkari...');

		try {
			// 1. Validar y subir la info del formulario de Stripe (PaymentElement)
			const { error: submitError } = await elements.submit();
			if (submitError) {
				toast.error(submitError.message, { id: toastId });
				setIsProcessing(false);
				return;
			}

			// 2. Mapeado de items y creación del intent en tu backend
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
				if (data.error === 'El correo ya está registrado. Por favor inicia sesión.') {
					setStep(1);
				}
				throw new Error(data.error || 'Error al procesar la orden');
			}

			// 3. CONFIRMACIÓN UNIVERSAL (Aquí estaba el error)
			// Usamos confirmPayment en lugar de confirmCardPayment para soportar Apple/Google Pay, etc.
			const { error } = await stripe.confirmPayment({
				elements,
				clientSecret: data.clientSecret,
				confirmParams: {
					// Stripe requiere una URL de retorno para métodos que redirigen (como algunos bancos o wallets)
					return_url: `${window.location.origin}/ecommerce/checkout/success`,
					payment_method_data: {
						billing_details: {
							email: formData.email,
							name: formData.name || '',
						},
					},
				},
				// Esto evita que Stripe recargue la página si el pago es inmediato (como tarjeta)
				redirect: 'if_required',
			});

			if (error) {
				toast.error(error.message, { id: toastId });
			} else {
				// Si llegamos aquí sin error y sin redirección, el pago fue exitoso
				toast.success('¡Pago exitoso! Disfruta tu café.', { id: toastId });

				setOrderResult({
					orderNumber: data.orderNumber,
					isNewUser: data.isNewUser,
					tempPassword: data.tempPassword,
				});

				updateFormData({
					phone: '',
					notes: '',
					couponCode: null,
					couponDiscount: 0,
				});
				clearCart();
				router.push('/ecommerce/checkout/success');
			}
		} catch (error: any) {
			toast.error(error.message, { id: toastId });
		} finally {
			setIsProcessing(false);
		}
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

				{/* Resumen de Confirmación Estilizado */}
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

				{/* Stripe Card Input Container */}
				<div className="space-y-2 mb-8">
					<label className="text-[10px] font-black text-beaver uppercase ml-2 tracking-widest">Datos de tarjeta</label>
					<div className="p-4 border border-border rounded-2xl bg-white shadow-inner focus-within:ring-2 focus-within:ring-reno/20 transition-all">
						<PaymentElement options={{ layout: 'tabs' }} />
					</div>
				</div>

				<div className="flex flex-col gap-5">
					<button
						disabled={isProcessing || items.length === 0}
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
				<div className="flex gap-4 grayscale opacity-50">{/* Logos de Visa/Mastercard */}</div>
				<p className="text-[9px] text-center text-muted-foreground leading-tight italic">
					Encriptación de 256 bits. Al confirmar, autorizas el cargo a tu tarjeta para procesar tu orden en Inkari.
				</p>
			</div>
		</div>
	);
}
