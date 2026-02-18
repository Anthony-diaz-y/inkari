import { Shield } from 'lucide-react';
import { LegalHighlight, LegalLayout, LegalSection } from '@/shared/ui/legal/LegalLayout';

export const metadata = {
	title: 'Política de Privacidad — Inkari',
	description: 'Política de privacidad y tratamiento de datos personales de Inkari Coffee.',
};

export default function PoliticaPrivacidadPage() {
	return (
		<LegalLayout
			title="Política de Privacidad"
			subtitle="Cómo recopilamos, usamos y protegemos tu información"
			lastUpdated="enero 2025"
			icon={<Shield size={24} />}
		>
			<LegalHighlight>
				En Inkari nos tomamos tu privacidad en serio. Esta política cumple con la <strong>Ley N° 29733</strong> — Ley de
				Protección de Datos Personales del Perú y su Reglamento (D.S. N° 003-2013-JUS).
			</LegalHighlight>

			<LegalSection title="1. Responsable del tratamiento">
				<p>
					<strong className="text-foreground">Inkari S.A.C.</strong>, con RUC 223344559911, domicilio en Lima, Lima, Perú. Banco
					de datos registrado ante la ANPD con código 22.
				</p>
			</LegalSection>

			<LegalSection title="2. Datos que recopilamos">
				<p>Recopilamos los siguientes datos personales:</p>
				<ul className="list-disc pl-5 space-y-1 mt-2">
					<li>
						<strong className="text-foreground">Datos de registro:</strong> nombre completo, correo electrónico y contraseña
						(almacenada con hash bcrypt).
					</li>
					<li>
						<strong className="text-foreground">Datos de perfil:</strong> teléfono y dirección (opcionales, solo si los
						proporcionas).
					</li>
					<li>
						<strong className="text-foreground">Datos de pedidos:</strong> historial de compras, productos adquiridos y
						personalizaciones.
					</li>
					<li>
						<strong className="text-foreground">Datos de pago:</strong> no almacenamos datos de tarjetas; son procesados
						directamente por Stripe y MercadoPago.
					</li>
					<li>
						<strong className="text-foreground">Datos de navegación:</strong> cookies técnicas y analíticas (ver sección de
						cookies).
					</li>
					<li>
						<strong className="text-foreground">Login social:</strong> si accedes con Google, recibimos nombre, correo y foto de
						perfil de tu cuenta Google.
					</li>
				</ul>
			</LegalSection>

			<LegalSection title="3. Finalidad del tratamiento">
				<p>Usamos tus datos para:</p>
				<ul className="list-disc pl-5 space-y-1 mt-2">
					<li>Gestionar tu cuenta y autenticar tu identidad.</li>
					<li>Procesar y confirmar tus pedidos.</li>
					<li>Enviarte correos transaccionales (confirmación de cuenta, pedidos, recuperación de contraseña).</li>
					<li>Mejorar la experiencia de la plataforma mediante análisis de uso.</li>
					<li>Cumplir con obligaciones legales y fiscales.</li>
					<li>Con tu consentimiento: enviarte comunicaciones promocionales y novedades de Inkari.</li>
				</ul>
			</LegalSection>

			<LegalSection title="4. Base legal del tratamiento">
				<p>
					El tratamiento se basa en: (a) la ejecución del contrato de compraventa, (b) el cumplimiento de obligaciones legales,
					(c) tu consentimiento para comunicaciones de marketing, y (d) nuestro interés legítimo en la seguridad de la plataforma.
				</p>
			</LegalSection>

			<LegalSection title="5. Transferencia a terceros">
				<p>Compartimos datos estrictamente necesarios con los siguientes proveedores de servicios:</p>
				<ul className="list-disc pl-5 space-y-1 mt-2">
					<li>
						<strong className="text-foreground">Stripe:</strong> procesamiento de pagos.
					</li>
					<li>
						<strong className="text-foreground">Cloudinary:</strong> almacenamiento de imágenes.
					</li>
					<li>
						<strong className="text-foreground">Brevo:</strong> envío de correos transaccionales.
					</li>
					<li>
						<strong className="text-foreground">Google:</strong> autenticación social y analítica.
					</li>
				</ul>
				<p className="mt-2">No vendemos ni cedemos tus datos a terceros con fines comerciales.</p>
			</LegalSection>

			<LegalSection title="6. Cookies">
				<p>
					Usamos cookies esenciales (sesión, carrito), analíticas (comportamiento de navegación) y de personalización
					(preferencias de usuario). Puedes gestionar tus preferencias en el aviso de cookies que aparece al ingresar a la
					plataforma.
				</p>
			</LegalSection>

			<LegalSection title="7. Conservación de datos">
				<p>
					Conservamos tus datos mientras tu cuenta esté activa. Si solicitas la eliminación de tu cuenta, tus datos personales
					serán eliminados en un plazo de 30 días, salvo aquellos que debamos conservar por obligación legal (datos fiscales: 5
					años).
				</p>
			</LegalSection>

			<LegalSection title="8. Tus derechos (ARCO)">
				<p>
					Tienes derecho a <strong className="text-foreground">Acceder</strong> a tus datos,{' '}
					<strong className="text-foreground">Rectificarlos</strong>, <strong className="text-foreground">Cancelarlos</strong> y{' '}
					<strong className="text-foreground">Oponerte</strong> a su tratamiento. Para ejercerlos, escríbenos a{' '}
					<a href="mailto:privacidad@inkari.shop" className="text-[var(--color-reno)] hover:underline">
						privacidad@inkari.shop
					</a>{' '}
					con asunto "Ejercicio de derechos ARCO" adjuntando copia de tu DNI. Responderemos en un plazo máximo de 20 días hábiles.
				</p>
			</LegalSection>

			<LegalSection title="9. Seguridad">
				<p>
					Implementamos medidas técnicas y organizativas para proteger tus datos: cifrado HTTPS, contraseñas hasheadas con bcrypt,
					tokens JWT de sesión, limitación de intentos de acceso (rate limiting) y acceso restringido a los datos por parte del
					personal.
				</p>
			</LegalSection>

			<LegalSection title="10. Menores de edad">
				<p>
					Inkari no está dirigido a menores de 18 años. No recopilamos intencionalmente datos de menores. Si detectamos que un
					menor ha creado una cuenta sin autorización, la eliminaremos de inmediato.
				</p>
			</LegalSection>

			<LegalSection title="11. Cambios en esta política">
				<p>
					Podemos actualizar esta política periódicamente. Te notificaremos por correo ante cambios relevantes. La fecha de última
					actualización aparece en el encabezado de esta página.
				</p>
			</LegalSection>

			<LegalSection title="12. Contacto">
				<p>
					Para consultas sobre privacidad:{' '}
					<a href="mailto:privacidad@inkari.shop" className="text-[var(--color-reno)] hover:underline">
						privacidad@inkari.shop
					</a>
					. También puedes presentar una reclamación ante la Autoridad Nacional de Protección de Datos Personales (ANPD) en{' '}
					<a
						href="https://www.gob.pe/anpd"
						target="_blank"
						rel="noopener noreferrer"
						className="text-[var(--color-reno)] hover:underline"
					>
						www.gob.pe/anpd
					</a>
					.
				</p>
			</LegalSection>
		</LegalLayout>
	);
}
