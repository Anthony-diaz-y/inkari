'use client';

import React, { useEffect, useState } from 'react';
import { Gift, Smartphone, Zap, CheckCircle2, Coffee as CupIcon, Bolt, Ticket, Icon, Crown } from 'lucide-react';
import { coffeeBean } from '@lucide/lab';
import { Button } from '@/components/ui/button';
import { BenefitCard, PrimeStep } from '../components/PrimeComponent';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { useAuthStore } from '@/modules/auth/store/authStore';
import { useRouter } from 'next/navigation';
import { sileo } from 'sileo';
import { PrimePaymentModal } from '../components/PrimePaymentModal';

export const PrimeContainer = () => {
	const { user, token, isAuthenticated, checkAuth } = useAuthStore();
	const router = useRouter();
	const [activeTier, setActiveTier] = useState(50);
	const [isPayModalOpen, setIsPayModalOpen] = useState(false);

	useEffect(() => {
		checkAuth();
	}, [checkAuth]);

	const options = {
		mode: 'subscription' as const,
		amount: 2990,
		currency: 'pen',
		appearance: {
			theme: 'flat' as const,
			variables: {
				colorPrimary: '#5e3e2b',
				colorBackground: '#ffffff',
				colorText: '#2d1f14',
				borderRadius: '16px',
				fontFamily: 'Poppins, sans-serif',
			},
		},
	};

	const handlePrimeClick = () => {
		if (!token || !user) {
			sileo.info({ title: 'Acceso requerido', description: 'Inicia sesión para unirte a Inkari Prime.', icon: <Crown /> });

			return;
		}

		// Validar si ya es Prime
		if (user.isPrime) {
			sileo.success({ title: '¡Ya eres Prime!', description: 'Disfruta de tus beneficios exclusivos.', icon: <Crown /> });
			return;
		}

		// Si está logueado y no es prime, abrimos el modal de pago
		setIsPayModalOpen(true);
	};

	const tiers = [
		{ id: 50, label: '50', reward: 'Un delivery sin costo a ubicaciones disponibles.' },
		{ id: 100, label: '100', reward: 'Personaliza tu bebida: shot extra de espresso, jarabe artesanal, leche vegetal, etc' },
		{ id: 200, label: '200', reward: 'Cualquier preparada a mano o un sándwich de nuestra vitrina premium.' },
		{ id: 500, label: '500', reward: 'Bolsa de café en grano (250g) o un accesorio exclusivo de nuestra tienda Inkari.' },
		{
			id: 1000,
			label: '1K ',
			reward: 'Productos seleccionades del menú (cafes, sándwiches, etc) de nuestra tienda Inkari gratis por un mes.',
		},
	];

	const buttonPrimary =
		'bg-[#5B3C29] text-white border-2 border-[#5B3C29] rounded-full h-14 px-10 text-lg font-bold shadow-lg hover:bg-white hover:text-black transition-all duration-300 cursor-pointer';

	return (
		<div className="bg-[#F9F5F1] min-h-screen font-sans selection:bg-[#5B3C29] selection:text-white pb-20 overflow-hidden">
			{/* HERO SECTION - Título con tazitas dispersas */}
			<section className="relative pt-24 pb-20 px-6 text-center lg:pt-15 lg:pb-36">
				{/* Tazitas decorativas dispersas (No superpuestas) */}
				<div className="absolute inset-0 pointer-events-none opacity-[0.08]">
					<CupIcon className="absolute top-10 left-[5%] w-10 h-10 rotate-12" />
					<CupIcon className="absolute top-40 left-[15%] w-8 h-8 -rotate-45" />
					<CupIcon className="absolute top-20 right-[10%] w-12 h-12 rotate-12" />
					<CupIcon className="absolute top-60 right-[25%] w-7 h-7 -rotate-12" />
					<CupIcon className="absolute bottom-10 left-[10%] w-14 h-14 rotate-45" />
					<CupIcon className="absolute bottom-40 right-[15%] w-10 h-10 rotate-12" />
					<CupIcon className="absolute top-1/2 left-[3%] w-9 h-9 rotate-90" />
					<CupIcon className="absolute bottom-[20%] right-[3%] w-11 h-11 -rotate-90" />
					<CupIcon className="absolute top-1/3 left-[50%] w-6 h-6 rotate-6" />
					<CupIcon className="absolute bottom-1/3 right-[50%] w-8 h-8 -rotate-6" />
					<CupIcon className="absolute top-3/4 left-[70%] w-10 h-10 rotate-30" />
					<CupIcon className="absolute bottom-1/3 right-[70%] w-12 h-12 -rotate-30" />
					<CupIcon className="absolute top-80 left-[40%] w-14 h-14 rotate-15" />
					<CupIcon className="absolute bottom-70 right-[40%] w-9 h-9 -rotate-15" />
					<CupIcon className="absolute top-10 right-[40%] w-7 h-7 rotate-60" />
					<CupIcon className="absolute bottom-50 left-[40%] w-11 h-11 -rotate-60" />
				</div>

				<div className="mx-auto relative z-10">
					<h2 className="text-5xl md:text-6xl font-black text-primary mb-6 tracking-tight">
						Descubre la experiencia <span className="text-secondary italic">Inkari Prime</span>
					</h2>

					<p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-5">
						Se parte de nuestra familia y obten beneficios exclusivos,
						<br />
						únete y demuestra tu pasión por el cafe y la cultura peruana.
					</p>

					<div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
						<Button disabled onClick={handlePrimeClick} className={buttonPrimary}>
							Pronto disponible
						</Button>
					</div>
				</div>
			</section>

			{/* VENTAJAS PRIME */}
			<section className="mb-30 px-6 max-w-7xl mx-auto">
				<div className="text-center mb-20">
					<h2 className="text-3xl font-black text-[#5B3C29] uppercase tracking-[0.35em]">Ventajas Prime</h2>
				</div>
				<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
					<BenefitCard
						icon={<Gift className="w-7 h-7" />}
						title="Cumpleaños"
						description="Una bebida de cortesía el día de tu cumpleaños para celebrar con nosotros."
					/>
					<BenefitCard
						icon={<Zap className="w-7 h-7" />}
						title="Refill de Café"
						description="Café del día caliente o té ilimitado durante tu estadía en tienda."
					/>
					<BenefitCard
						icon={<CheckCircle2 className="w-7 h-7" />}
						title="Acceso VIP"
						description="Prueba lanzamientos de temporada antes que cualquier otro cliente."
					/>
					<BenefitCard
						icon={<Smartphone className="w-7 h-7" />}
						title="Inkari App"
						description="Pide desde tu celular y recoge tu pedido favorito sin hacer colas."
					/>
					<BenefitCard
						icon={<Ticket className="w-7 h-7" />}
						title="Cupones Exclusivos"
						description="Obtén cupones de descuento mensuales para tus productos favoritos."
					/>
					<BenefitCard
						icon={<Icon iconNode={coffeeBean} className="w-7 h-7" />}
						title="Doble Puntuación"
						description="Días especiales donde cada compra acumula el doble de KARIS."
					/>
				</div>
			</section>

			{/* El Camino */}
			<section className="py-10 max-w-6xl mx-auto px-5 bg-white rounded-[4rem] shadow-sm mb-16 border border-gray-50">
				<div className="text-center mb-16">
					<h2 className="text-3xl font-black text-[#5B3C29] mb-4 uppercase tracking-widest">El camino del Kari</h2>
					<p className="flex items-center text-lg text-gray-600 justify-center">Cada visita es una oportunidad para ganar.</p>
				</div>
				<div className="grid md:grid-cols-3 gap-20 relative">
					<PrimeStep number="1" title="Regístrate" desc="Crea tu cuenta en segundos y empieza a sumar desde tu primera visita." />
					<PrimeStep number="2" title="Acumula" desc="Por cada S/ 1.00 de consumo recibes 1 KARI en tu cuenta Inkari." />
					<PrimeStep number="3" title="Disfruta" desc="Canjea tus Karis por bebidas, alimentos y sorpresas de nuestra marca." />
					<div className="hidden md:block absolute top-7 left-[15%] right-[15%] h-[2px] bg-gray-50 -z-10" />
				</div>
			</section>

			<section className="py-20 px-6 max-w-5xl mx-auto">
				<div className="text-center mb-16">
					<h2 className="text-3xl font-black text-[#5B3C29] mb-4 uppercase tracking-widest">Canjea tus Karis</h2>
					<p className="flex items-center text-lg text-gray-600 mb-2 justify-center">
						Selecciona un nivel para descubrir tu recompensa
					</p>
				</div>

				{/* Selector de Karis*/}
				<div className="flex justify-center gap-6 md:gap-14 mb-16 overflow-x-auto pb-6 no-scrollbar">
					{tiers.map((tier) => (
						<button
							key={tier.id}
							onClick={() => setActiveTier(tier.id)}
							className={`flex flex-col items-center transition-all duration-300 min-w-[90px] relative group ${
								activeTier === tier.id ? 'scale-110' : 'opacity-30 hover:opacity-60'
							}`}
						>
							<div className={`w-20 h-20 rounded-full flex items-center justify-center `}>
								{/* Círculo central */}
								<div
									className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
										activeTier === tier.id ? 'border-[#5B3C29] bg-white shadow-lg' : 'border-gray-200 bg-transparent'
									}`}
								>
									<span className="text-2xl font-black text-[#5B3C29]">{tier.label}</span>
								</div>
							</div>
							<span
								className={`text-[12px] font-black tracking-widest uppercase mt-3 transition-colors ${
									activeTier === tier.id ? 'text-[#5B3C29]' : 'text-gray-400'
								}`}
							>
								Karis
							</span>
						</button>
					))}
				</div>

				{/* Card de Recompensas */}
				<div className="bg-white rounded-[3.5rem] p-10 md:p-16 shadow-2xl shadow-gray-200/50 flex flex-col md:flex-row items-center gap-14 border border-gray-50 relative overflow-hidden group">
					<div className="w-44 h-44 md:w-64 md:h-64 bg-[#F9F5F1] rounded-full flex items-center justify-center shrink-0 shadow-inner">
						<Icon
							iconNode={coffeeBean}
							className="w-20 h-20 md:w-32 md:h-32 text-[#5B3C29] transition-transform duration-700 group-hover:rotate-12"
							strokeWidth={1.5}
						/>
					</div>
					<div className="text-center md:text-left z-10">
						<h3 className="text-4xl font-black text-[#5B3C29] mb-6 tracking-tighter uppercase leading-none">
							{' '}
							{activeTier} Karis
						</h3>
						<p className="flex items-center text-gray-600 mb-10 justify-center md:justify-start text-xl ">
							{tiers.find((t) => t.id === activeTier)?.reward}
						</p>
						<Button className={buttonPrimary} disabled>
							Ver detalles del canje
						</Button>
					</div>
				</div>
			</section>

			{/* BANNER FINAL */}
			<section className="px-4">
				<div className="max-w-8xl mx-auto bg-[#5B3C29] rounded-[4rem] py-24 px-8 text-center text-white relative overflow-hidden shadow-2xl">
					{/* Tazitas decorativas el banner final */}
					<div className="absolute inset-0 pointer-events-none opacity-[0.05]">
						<CupIcon className="absolute top-10 left-[5%] w-10 h-10 rotate-12" />
						<CupIcon className="absolute top-40 left-[15%] w-8 h-8 -rotate-45" />
						<CupIcon className="absolute top-20 right-[10%] w-12 h-12 rotate-12" />
						<CupIcon className="absolute top-60 right-[25%] w-7 h-7 -rotate-12" />
						<CupIcon className="absolute bottom-10 left-[10%] w-14 h-14 rotate-45" />
						<CupIcon className="absolute bottom-40 right-[15%] w-10 h-10 rotate-12" />
						<CupIcon className="absolute top-1/2 left-[3%] w-9 h-9 rotate-90" />
						<CupIcon className="absolute bottom-[20%] right-[3%] w-11 h-11 -rotate-90" />
						<CupIcon className="absolute top-1/3 left-[50%] w-6 h-6 rotate-6" />
						<CupIcon className="absolute bottom-1/3 right-[50%] w-8 h-8 -rotate-6" />
						<CupIcon className="absolute top-3/4 left-[70%] w-10 h-10 rotate-30" />
						<CupIcon className="absolute bottom-1/3 right-[70%] w-12 h-12 -rotate-30" />
						<CupIcon className="absolute bottom-70 right-[40%] w-9 h-9 -rotate-15" />
						<CupIcon className="absolute top-10 right-[40%] w-7 h-7 rotate-60" />
						<CupIcon className="absolute bottom-50 left-[40%] w-11 h-11 -rotate-60" />
					</div>

					<div className="relative z-10 ">
						<h2 className="text-4xl md:text-6xl font-black mb-8 leading-tight  uppercase">El prime está en tus manos</h2>
						<p className="flex items-center text-white/80 mb-12 justify-center text-lg md:text-2xl font-medium">
							Únete hoy y te regalamos tus primeros 10 KARIS de bienvenida. <br />
							La experiencia Inkari Prime te está esperando.
						</p>
						<Button className="bg-white text-[#5B3C29] hover:bg-gray-200 rounded-full h-18 px-16 text-xl font-black shadow-xl ">
							Registrate ahora
						</Button>
					</div>
				</div>
			</section>
			<PrimePaymentModal isOpen={isPayModalOpen} onClose={() => setIsPayModalOpen(false)} />
		</div>
	);
};
