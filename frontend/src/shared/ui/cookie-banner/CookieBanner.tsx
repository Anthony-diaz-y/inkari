'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Cookie, Settings, Shield, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useCookieConsent } from './use-cookie-consent';

export function CookieBanner() {
	const { showBanner, accept, decline } = useCookieConsent();
	const [showDetails, setShowDetails] = useState(false);

	return (
		<AnimatePresence>
			{showBanner && (
				<motion.div
					initial={{ y: 120, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					exit={{ y: 120, opacity: 0 }}
					transition={{ type: 'spring', stiffness: 260, damping: 28 }}
					className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4"
				>
					<div className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
						{/* Franja decorativa superior */}
						<div className="h-1 w-full bg-gradient-to-r from-[var(--color-irish)] via-[var(--color-reno)] to-[var(--color-beaver)]" />

						<div className="p-5">
							{/* Header */}
							<div className="flex items-start justify-between gap-3 mb-3">
								<div className="flex items-center gap-2.5">
									<div className="flex-shrink-0 p-2 rounded-xl bg-[var(--color-spanish)]/30">
										<Cookie size={20} className="text-[var(--color-irish)]" />
									</div>
									<div>
										<h3 className="font-semibold text-foreground text-sm leading-tight">Usamos cookies</h3>
										<p className="text-muted-foreground text-xs mt-0.5">Para una mejor experiencia en Inkari</p>
									</div>
								</div>
								<button
									onClick={decline}
									aria-label="Cerrar sin aceptar"
									className="flex-shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
								>
									<X size={16} />
								</button>
							</div>

							{/* Descripción */}
							<p className="text-muted-foreground text-xs leading-relaxed mb-3">
								Usamos cookies esenciales para el funcionamiento del sitio (sesión, carrito), y cookies opcionales para analítica
								y personalización. Puedes aceptar todas o solo las esenciales.
							</p>

							{/* Panel de detalles */}
							<AnimatePresence>
								{showDetails && (
									<motion.div
										initial={{ height: 0, opacity: 0 }}
										animate={{ height: 'auto', opacity: 1 }}
										exit={{ height: 0, opacity: 0 }}
										transition={{ duration: 0.2 }}
										className="overflow-hidden mb-3"
									>
										<div className="bg-muted/30 rounded-xl p-3 space-y-2 border border-border/50">
											{COOKIE_TYPES.map((type) => (
												<div key={type.name} className="flex items-start gap-2.5">
													<type.icon size={14} className="text-[var(--color-reno)] mt-0.5 flex-shrink-0" />
													<div>
														<div className="flex items-center gap-1.5">
															<span className="text-foreground text-xs font-medium">{type.name}</span>
															{type.required && (
																<span className="text-[10px] bg-[var(--color-spanish)]/40 text-[var(--color-irish)] px-1.5 py-0.5 rounded-full font-medium">
																	Esencial
																</span>
															)}
														</div>
														<p className="text-muted-foreground text-[11px] leading-relaxed mt-0.5">{type.description}</p>
													</div>
												</div>
											))}
										</div>
									</motion.div>
								)}
							</AnimatePresence>

							{/* Footer: links y botones */}
							<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
								{/* Links */}
								<div className="flex items-center gap-3 text-[11px]">
									<button
										onClick={() => setShowDetails(!showDetails)}
										className="text-[var(--color-reno)] hover:text-[var(--color-irish)] hover:underline transition-colors font-medium"
									>
										{showDetails ? 'Ocultar detalles' : 'Ver detalles'}
									</button>
									<span className="text-border">·</span>
									<Link
										href="/politica-privacidad"
										className="text-muted-foreground hover:text-foreground hover:underline transition-colors"
									>
										Política de privacidad
									</Link>
								</div>

								{/* Botones */}
								<div className="flex items-center gap-2 w-full sm:w-auto">
									<button
										onClick={decline}
										className="flex-1 sm:flex-none px-4 py-2 text-xs font-medium rounded-xl border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
									>
										Solo esenciales
									</button>
									<button
										onClick={accept}
										className="flex-1 sm:flex-none px-5 py-2 text-xs font-semibold rounded-xl bg-[var(--color-irish)] text-primary-foreground hover:bg-[var(--color-mojo)] hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
									>
										Aceptar todo
									</button>
								</div>
							</div>
						</div>
					</div>
				</motion.div>
			)}
		</AnimatePresence>
	);
}

const COOKIE_TYPES = [
	{
		name: 'Cookies esenciales',
		icon: Shield,
		required: true,
		description: 'Necesarias para el funcionamiento básico: sesión de usuario, carrito de compras y seguridad.',
	},
	{
		name: 'Cookies analíticas',
		icon: Settings,
		required: false,
		description: 'Nos ayudan a entender cómo usas Inkari para mejorar la experiencia.',
	},
	{
		name: 'Cookies de personalización',
		icon: Cookie,
		required: false,
		description: 'Recuerdan tus preferencias como tema, tienda favorita e historial de pedidos.',
	},
];
