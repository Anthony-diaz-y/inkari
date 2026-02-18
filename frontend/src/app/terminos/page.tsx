import { ScrollText } from 'lucide-react';
import { LegalHighlight, LegalLayout, LegalSection } from '@/shared/ui/legal/LegalLayout';

export const metadata = {
	title: 'Términos y Condiciones — Inkari',
	description: 'Términos y condiciones de uso de la plataforma Inkari Coffee.',
};

export default function TerminosPage() {
	return (
		<LegalLayout
			title="Términos y Condiciones"
			subtitle="Condiciones de uso de la plataforma Inkari Coffee"
			lastUpdated="febrero 2026"
			icon={<ScrollText size={24} />}
		>
			<LegalHighlight>
				Al acceder y usar la plataforma Inkari, aceptas estos términos en su totalidad. Si no estás de acuerdo con alguna parte,
				te pedimos que no uses nuestros servicios.
			</LegalHighlight>

			<LegalSection title="1. Identificación del titular">
				<p>
					<strong className="text-foreground">Inkari Coffee S.A.C.</strong>, con RUC [COMPLETAR], domicilio en [COMPLETAR
					DIRECCIÓN], Lima, Perú. Correo de contacto:{' '}
					<a href="mailto:info@inkari.shop" className="text-[var(--color-reno)] hover:underline">
						info@inkari.shop
					</a>
					.
				</p>
			</LegalSection>

			<LegalSection title="2. Objeto del servicio">
				<p>
					Inkari es una plataforma de comercio electrónico que permite a los usuarios explorar el catálogo de productos de la
					cafetería, realizar pedidos en línea para recojo en tienda, gestionar su cuenta personal e historial de pedidos, y
					acceder a la membresía Inkari Prime.
				</p>
			</LegalSection>

			<LegalSection title="3. Registro y cuenta de usuario">
				<p>
					Para realizar pedidos debes crear una cuenta con datos verídicos y actualizados. Eres responsable de mantener la
					confidencialidad de tu contraseña y de todas las actividades realizadas bajo tu cuenta. Inkari no será responsable de
					pérdidas por uso no autorizado de tu cuenta si no nos notificaste oportunamente.
				</p>
				<p>
					Inkari se reserva el derecho de suspender o eliminar cuentas que incumplan estos términos, proporcionen información
					falsa, o realicen actividades fraudulentas.
				</p>
			</LegalSection>

			<LegalSection title="4. Proceso de compra y precios">
				<p>
					Los precios mostrados en la plataforma incluyen IGV (18%) y están expresados en Soles peruanos (PEN). Inkari se reserva
					el derecho de modificar los precios en cualquier momento, sin previo aviso, pero los pedidos confirmados mantendrán el
					precio al momento de la compra.
				</p>
				<p>
					Un pedido se considera confirmado cuando recibes el correo de confirmación y el pago ha sido procesado exitosamente.
				</p>
			</LegalSection>

			<LegalSection title="5. Métodos de pago">
				<p>
					Aceptamos pagos mediante tarjeta de crédito/débito a través de <strong className="text-foreground">Stripe</strong>.
					Todos los datos de pago son procesados de forma segura por estos proveedores y no son almacenados en nuestros
					servidores.
				</p>
			</LegalSection>

			<LegalSection title="6. Cancelaciones y reembolsos">
				<p>
					Puedes cancelar un pedido dentro de los primeros 5 minutos si su estado es "Pendiente". Los reembolsos por cancelación
					válida se procesan en un plazo de 5 a 10 días hábiles al método de pago original, según los tiempos del procesador de
					pagos.
				</p>
				<p>
					Para reclamaciones de calidad o productos incorrectos, contáctanos dentro de las 2 horas del retiro del pedido con
					fotografías del producto.
				</p>
			</LegalSection>

			<LegalSection title="7. Inkari Prime">
				<p>
					La membresía Inkari Prime es una suscripción de pago con beneficios exclusivos. La suscripción se renueva
					automáticamente según el plan elegido. Puedes cancelarla en cualquier momento desde tu perfil; la cancelación aplica al
					siguiente período de facturación.
				</p>
			</LegalSection>

			<LegalSection title="8. Propiedad intelectual">
				<p>
					Todos los contenidos de la plataforma (logo, imágenes, textos, diseño) son propiedad de Inkari Coffee S.A.C. o sus
					licenciantes. Queda prohibida su reproducción, distribución o uso comercial sin autorización expresa.
				</p>
			</LegalSection>

			<LegalSection title="9. Limitación de responsabilidad">
				<p>
					Inkari no será responsable por daños indirectos, pérdida de datos, interrupción del servicio por causas de fuerza mayor,
					ni por contenidos de terceros enlazados desde la plataforma. Nuestra responsabilidad máxima estará limitada al monto del
					pedido en disputa.
				</p>
			</LegalSection>

			<LegalSection title="10. Ley aplicable y jurisdicción">
				<p>
					Estos términos se rigen por las leyes de la República del Perú, incluyendo la Ley N° 29571 (Código de Protección y
					Defensa del Consumidor) y la Ley N° 29733 (Ley de Protección de Datos Personales). Cualquier disputa se someterá a la
					jurisdicción de los Juzgados y Tribunales de Lima, Perú.
				</p>
			</LegalSection>

			<LegalSection title="11. Modificaciones">
				<p>
					Inkari puede actualizar estos términos en cualquier momento. Te notificaremos por correo electrónico ante cambios
					sustanciales. El uso continuado de la plataforma tras la notificación implica la aceptación de los nuevos términos.
				</p>
			</LegalSection>

			<LegalSection title="12. Contacto">
				<p>
					Para consultas sobre estos términos escríbenos a{' '}
					<a href="mailto:info@inkari.com" className="text-[var(--color-reno)] hover:underline">
						info@inkari.shop
					</a>
					.
				</p>
			</LegalSection>
		</LegalLayout>
	);
}
