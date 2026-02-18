'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import { LegalLayout } from '@/shared/ui/legal/LegalLayout';

const FAQ_SECTIONS = [
	{
		category: 'Pedidos y Compras',
		items: [
			{
				q: '¿Cómo realizo un pedido en Inkari?',
				a: 'Navega a nuestro menú, selecciona los productos que deseas, personalízalos a tu gusto (tamaño, tipo de leche, extras) y agrégalos al carrito. Luego procede al checkout, elige tu método de pago y confirma tu pedido.',
			},
			{
				q: '¿Puedo modificar o cancelar mi pedido después de realizarlo?',
				a: "Puedes cancelar tu pedido dentro de los primeros 5 minutos tras confirmarlo, mientras su estado sea 'Pendiente'. Una vez que pase a 'Confirmado', el pedido ya está en preparación y no es posible modificarlo. Escríbenos al correo si necesitas ayuda.",
			},
			{
				q: '¿Cómo hago seguimiento de mi pedido?',
				a: "Ingresa a tu cuenta y ve a 'Mis Pedidos'. Ahí verás el estado actualizado en tiempo real: Pendiente → Confirmado → En preparación → Listo → Entregado.",
			},
			{
				q: '¿Tienen delivery a domicilio?',
				a: 'Por el momento nuestros pedidos son para recojo en tienda. Puedes elegir la tienda Inkari más cercana a ti desde el localizador de tiendas. Próximamente habilitaremos delivery a domicilio.',
			},
		],
	},
	{
		category: 'Pagos y Cupones',
		items: [
			{
				q: '¿Qué métodos de pago aceptan?',
				a: 'Aceptamos pagos con tarjeta de crédito y débito a través de Stripe (Visa, Mastercard, American Express). Todos los pagos están cifrados y son 100% seguros.',
			},
			{
				q: '¿Cómo uso un cupón de descuento?',
				a: 'En el paso de checkout encontrarás un campo para ingresar tu código de cupón. Aplícalo antes de confirmar el pago. El descuento se refleja automáticamente en el total. Los cupones tienen fecha de vencimiento y condiciones mínimas de compra.',
			},
			{
				q: 'Mi pago fue rechazado, ¿qué hago?',
				a: 'Verifica que los datos de tu tarjeta sean correctos y que tengas fondos suficientes. Si el problema persiste, intenta con otro método de pago o contacta a tu banco. También puedes escribirnos a info@inkari.shop para ayudarte.',
			},
			{
				q: '¿Me devuelven el dinero si cancelo un pedido?',
				a: 'Sí. Si cancelas dentro del plazo permitido, el reembolso se procesa automáticamente y se refleja en tu método de pago original en un plazo de 5 a 10 días hábiles dependiendo de tu banco.',
			},
		],
	},
	{
		category: 'Cuenta y Perfil',
		items: [
			{
				q: '¿Cómo creo una cuenta en Inkari?',
				a: "Haz clic en 'Registrarse', ingresa tu nombre, correo y contraseña. Recibirás un código OTP de 6 dígitos en tu correo para verificar tu cuenta. También puedes registrarte con tu cuenta de Google.",
			},
			{
				q: 'Olvidé mi contraseña, ¿cómo la recupero?',
				a: "En la pantalla de login, haz clic en '¿Olvidaste tu contraseña?'. Ingresa tu correo registrado y te enviaremos un enlace para restablecer tu contraseña. El enlace es válido por 30 minutos.",
			},
			{
				q: '¿Puedo cambiar mi correo electrónico?',
				a: 'Actualmente el correo electrónico no es editable por seguridad. Si necesitas actualizarlo, contáctanos directamente a info@inkari.shop y te ayudamos con el proceso.',
			},
		],
	},
	{
		category: 'Inkari Prime',
		items: [
			{
				q: '¿Qué es Inkari Prime?',
				a: 'Inkari Prime es nuestra membresía exclusiva para los amantes del café. Obtén descuentos especiales, acceso anticipado a nuevos productos, bebidas de cortesía y beneficios únicos cada mes.',
			},
			{
				q: '¿Cómo me suscribo a Inkari Prime?',
				a: "Visita la sección 'Prime' en el menú principal, elige el plan que más te convenga y completa el pago. Tu membresía se activa de forma inmediata.",
			},
		],
	},
];

function FaqItem({ q, a }: { q: string; a: string }) {
	const [open, setOpen] = useState(false);
	return (
		<div className="border border-border rounded-xl overflow-hidden">
			<button
				onClick={() => setOpen(!open)}
				className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-muted/30 transition-colors"
			>
				<span className="text-sm font-medium text-foreground">{q}</span>
				<motion.span
					animate={{ rotate: open ? 180 : 0 }}
					transition={{ duration: 0.2 }}
					className="flex-shrink-0 text-muted-foreground"
				>
					<ChevronDown size={16} />
				</motion.span>
			</button>
			<AnimatePresence initial={false}>
				{open && (
					<motion.div
						initial={{ height: 0, opacity: 0 }}
						animate={{ height: 'auto', opacity: 1 }}
						exit={{ height: 0, opacity: 0 }}
						transition={{ duration: 0.22 }}
						className="overflow-hidden"
					>
						<div className="px-4 pb-4 pt-1 text-sm text-muted-foreground leading-relaxed border-t border-border/50">{a}</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

export default function FaqContainer() {
	return (
		<LegalLayout title="Preguntas Frecuentes" subtitle="Todo lo que necesitas saber sobre Inkari" icon={<HelpCircle size={24} />}>
			<div className="space-y-10">
				{FAQ_SECTIONS.map((section) => (
					<div key={section.category}>
						<h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--color-reno)] mb-3">{section.category}</h3>
						<div className="space-y-2">
							{section.items.map((item) => (
								<FaqItem key={item.q} q={item.q} a={item.a} />
							))}
						</div>
					</div>
				))}

				{/* Contacto al final */}
				<div className="bg-[var(--color-irish)]/5 border border-[var(--color-irish)]/20 rounded-2xl p-6 text-center">
					<p className="text-sm text-foreground font-medium mb-1">¿No encontraste lo que buscabas?</p>
					<p className="text-xs text-muted-foreground mb-4">Nuestro equipo está listo para ayudarte</p>
					<a
						href="mailto:info@inkari.shop"
						className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--color-irish)] text-white text-sm font-medium hover:bg-[var(--color-mojo)] transition-colors"
					>
						Escríbenos
					</a>
				</div>
			</div>
		</LegalLayout>
	);
}
