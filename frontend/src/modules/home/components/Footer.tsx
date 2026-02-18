'use client';

import Link from 'next/link';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin, Coffee, Send } from 'lucide-react';
import Logo from '@/modules/auth/components/ui/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function Footer() {
	const currentYear = new Date().getFullYear();

	return (
		<footer className="bg-primary text-primary-foreground">
			{/* Sección Superior: Suscripción */}
			<div className="border-b border-primary-foreground/10">
				<div className="container mx-auto px-6 py-12 flex flex-col md:flex-row justify-between items-center gap-8">
					<div className="max-w-md text-center md:text-left">
						<h4 className="text-2xl font-bold font-poppins mb-2">Únete a la experiencia</h4>
						<p className="text-primary-foreground/70">
							Recibe promociones exclusivas y noticias sobre nuestros nuevos granos premium.
						</p>
					</div>
					<div className="flex w-full max-w-sm items-center space-x-2 bg-white/5 p-1.5 rounded-2xl border border-white/10">
						<Input
							type="email"
							placeholder="Tu correo electrónico"
							className="bg-transparent border-none focus-visible:ring-0 placeholder:text-primary-foreground/40 text-white"
						/>
						<Button size="icon" className="bg-secondary hover:bg-secondary/80 text-white rounded-xl">
							<Send size={18} />
						</Button>
					</div>
				</div>
			</div>

			{/* Sección Media: Enlaces y Contacto */}
			<div className="container mx-auto px-6 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
				{/* Columna 1: Marca */}
				<div className="space-y-6 bg-w text-center sm:text-left flex flex-col items-center sm:items-start">
					<div className="drop-shadow-[0_5px_15px_rgba(0,0,0,0.6)] brightness-150 saturate-150">
						<Logo />
					</div>
					<p className="text-primary-foreground/70 leading-relaxed max-w-xs">
						Fusionamos el arte del café con la riqueza cultural de las civilizaciones prehispánicas del Perú.
					</p>
					<div className="flex gap-4">
						<Link href="#" className="p-2 bg-white/5 rounded-full hover:bg-secondary hover:scale-110 transition-all">
							<Facebook size={20} />
						</Link>
						<Link href="#" className="p-2 bg-white/5 rounded-full hover:bg-secondary hover:scale-110 transition-all">
							<Instagram size={20} />
						</Link>
						<Link href="#" className="p-2 bg-white/5 rounded-full hover:bg-secondary hover:scale-110 transition-all">
							<Twitter size={20} />
						</Link>
					</div>
				</div>

				{/* Columna 2: Enlaces Rápidos */}
				<div className="text-center sm:text-left">
					<h5 className="text-lg font-bold mb-6 font-poppins">Nuestra Tienda</h5>
					<ul className="space-y-4 text-primary-foreground/70">
						<li>
							<Link href="/ecommerce/menu" className="hover:text-secondary transition-colors">
								Menú de Cafés
							</Link>
						</li>
						<li>
							<Link href="/store/map" className="hover:text-secondary transition-colors">
								Nuestras Sedes
							</Link>
						</li>
						<li>
							<Link href="#" className="hover:text-secondary transition-colors">
								Servicio Delivery
							</Link>
						</li>
						<li>
							<Link href="#" className="hover:text-secondary transition-colors">
								Merchandising
							</Link>
						</li>
					</ul>
				</div>

				{/* Columna 3: Información */}
				<div className="text-center sm:text-left">
					<h5 className="text-lg font-bold mb-6 font-poppins">Atención al Cliente</h5>
					<ul className="space-y-4 text-primary-foreground/70">
						<li>
							<Link href="/faq" className="hover:text-secondary transition-colors">
								Preguntas Frecuentes
							</Link>
						</li>
						<li>
							<Link href="/libro-reclamaciones" className="hover:text-secondary transition-colors">
								Libro de Reclamaciones
							</Link>
						</li>
						<li>
							<Link href="/terminos" className="hover:text-secondary transition-colors">
								Términos y Condiciones
							</Link>
						</li>
						<li>
							<Link href="/politica-privacidad" className="hover:text-secondary transition-colors">
								Privacidad
							</Link>
						</li>
					</ul>
				</div>

				{/* Columna 4: Contacto Directo */}
				<div className="text-center sm:text-left space-y-4">
					<h5 className="text-lg font-bold mb-6 font-poppins">Contacto</h5>
					<div className="flex items-center justify-center sm:justify-start gap-3 text-primary-foreground/70">
						<MapPin size={18} className="text-secondary" />
						<span>Av. Colonial 3866, Callao - Perú</span>
					</div>
					<div className="flex items-center justify-center sm:justify-start gap-3 text-primary-foreground/70">
						<Phone size={18} className="text-secondary" />
						<span>+51 900 123 456</span>
					</div>
					<div className="flex items-center justify-center sm:justify-start gap-3 text-primary-foreground/70">
						<Mail size={18} className="text-secondary" />
						<span>contacto@inkari.shop</span>
					</div>
				</div>
			</div>

			{/* Sección Inferior: Copyright */}
			<div className="border-t border-primary-foreground/10 py-8 bg-black/10">
				<div className="container mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-primary-foreground/50">
					<p>© {currentYear} Inkari. Todos los derechos reservados.</p>
					<div className="flex gap-6">
						<Link href="#" className="hover:text-white transition-colors">
							Soporte Técnico
						</Link>
						<p className="flex items-center gap-1">
							Hecho con <Coffee size={14} className="text-secondary" /> por Inkari Dev Team
						</p>
					</div>
				</div>
			</div>
		</footer>
	);
}
