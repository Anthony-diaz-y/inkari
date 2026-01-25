'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { User, Coffee, Star, MapPin, Loader2, Clock, CheckCircle2, HelpCircle } from 'lucide-react';
import { useProfile } from '../hooks/useProfile';
import { useEffect, useMemo, useState } from 'react';
import { EditProfileModal } from '../components/EditProfileModal';
import { ProfileSkeleton } from '../skeletons/ProfileSkeleton';

export default function ClientProfileContainer() {
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [showProgress, setShowProgress] = useState(false);
	const [showTooltip, setShowTooltip] = useState(false);
	const { profileQuery } = useProfile();
	const { data: profile, isLoading, isError } = profileQuery;

	// Calcular el porcentaje real de completitud del perfil
	const realPercentage = useMemo(() => {
		if (!profile) return 0;
		const fields = [{ value: profile.name }, { value: profile.dni }, { value: profile.phone }, { value: profile.address }];
		return fields.reduce((acc, field) => (field.value ? acc + 25 : acc), 0);
	}, [profile]);

	useEffect(() => {
		if (!profile) return;

		if (realPercentage === 100) {
			// Si llegamos a 100 después de una edición, esperamos para cerrar
			const timer = setTimeout(() => setShowProgress(false), 2000);
			return () => clearTimeout(timer);
		}

		// Si es menor a 100, siempre mostramos la barra
		setShowProgress(true);
	}, [realPercentage, profile]);

	if (isLoading) {
		return <ProfileSkeleton />;
	}

	// Manejo de error o perfil no encontrado
	if (isError || !profile) {
		return (
			<div className="h-96 flex flex-col items-center justify-center text-beaver">
				<p className="font-bold">No pudimos cargar tu perfil. Inténtalo de nuevo.</p>
			</div>
		);
	}

	// Extraer primer nombre de forma segura
	const firstName = profile.name?.split(' ')[0] || 'Inkari Lover';
	return (
		<motion.div
			initial="hidden"
			animate="visible"
			variants={{
				hidden: { opacity: 0, y: 20 },
				visible: { opacity: 1, y: 0, transition: { duration: 0.5, staggerChildren: 0.1 } },
			}}
			className="max-w-4xl mx-auto p-6 space-y-6 font-poppins"
		>
			<AnimatePresence>
				{showProgress && (
					<motion.div
						initial={{ opacity: 0, height: 0 }}
						animate={{ opacity: 1, height: 'auto' }}
						exit={{
							opacity: 0,
							scale: 0.95,
							transition: { duration: 0.8 },
						}}
						transition={{ duration: 0.4, ease: 'easeInOut' }}
						className="overflow-hidden"
					>
						<div className="bg-white p-6 rounded-[2rem] border border-spanish shadow-sm mb-6">
							<div className="flex justify-between items-end mb-3">
								<div>
									<h4 className="text-irish font-black text-sm italic tracking-tight">
										{realPercentage === 100 ? '¡Perfil completado!' : 'Completa tu perfil'}
									</h4>
									<p className="text-[10px] text-beaver font-medium">
										{realPercentage === 100 ? '¡Excelente! Todo listo.' : 'Faltan datos para que tu experiencia sea perfecta.'}
									</p>
								</div>
								{/* Aquí el número llegará al 100% y se quedará ahí hasta que el timer lo oculte */}
								<span
									className={`text-lg font-black tracking-tighter transition-colors duration-500 ${realPercentage === 100 ? 'text-emerald-500' : 'text-reno'}`}
								>
									{realPercentage}%
								</span>
							</div>

							<div className="w-full h-3 bg-spanish/20 rounded-full overflow-hidden border border-spanish/30">
								<motion.div
									initial={{ width: 0 }}
									animate={{ width: `${realPercentage}%` }}
									transition={{ duration: 1.2, ease: 'circOut' }}
									className={`h-full rounded-full transition-colors duration-500 ${realPercentage === 100 ? 'bg-emerald-500' : 'bg-reno'}`}
								/>
							</div>
						</div>
					</motion.div>
				)}
			</AnimatePresence>

			{/* Header de Bienvenida */}
			<motion.div
				variants={{ hidden: { opacity: 0, x: -10 }, visible: { opacity: 1, x: 0 } }}
				className="bg-irish text-white p-8 rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row gap-4 justify-between items-center relative border-b-8 border-reno"
			>
				<div className="z-10">
					<motion.h1 className="text-4xl font-black italic tracking-tighter">¡Hola, {firstName}!</motion.h1>
					<p className="text-spanish/80 text-[10px] mt-2 uppercase tracking-[0.3em] font-bold">Inkari Lover de Corazón</p>
				</div>

				<motion.div
					whileHover={{ scale: 1.05 }}
					className="bg-white/10 backdrop-blur-md p-5 rounded-3xl z-10 text-center border border-white/20 relative group"
				>
					<div className="flex items-center justify-center gap-2 mb-1">
						<p className="text-[10px] font-black uppercase tracking-widest text-spanish">Karis Acumulados</p>

						{/* Tooltip Informativo */}
						<div className="relative" onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}>
							<HelpCircle size={14} className="text-spanish opacity-60 hover:opacity-100 transition-opacity cursor-help" />

							<AnimatePresence>
								{showTooltip && (
									<motion.div
										initial={{ opacity: 0, y: -10 }}
										animate={{ opacity: 1, y: 0 }}
										exit={{ opacity: 0, y: -5 }}
										// Cambiamos 'bottom-full' por 'top-full' y aumentamos z-index a 100
										className="absolute top-full right-0 mt-3 w-64 z-[100] pointer-events-none"
									>
										<div className="bg-[#1A1A1A] text-white text-[11px] p-4 rounded-2xl shadow-2xl relative leading-snug border border-white/10 font-medium">
											{/* Triángulo apuntando hacia ARRIBA ahora */}
											<div className="absolute bottom-full right-1.5 border-8 border-transparent border-b-[#1A1A1A]" />

											<p>
												<span className="text-reno font-black uppercase block mb-1 tracking-widest">Puntos Karis</span>
												Sigue acumulando Karis en cada una de tus compras. Muy pronto podrás canjearlos por productos gratis y
												descuentos exclusivos en Inkari.
											</p>
										</div>
									</motion.div>
								)}
							</AnimatePresence>
						</div>
					</div>

					<div className="flex items-center gap-3 justify-center">
						<div className="bg-reno p-1.5 rounded-lg shadow-lg">
							<Coffee className="w-5 h-5 text-white" />
						</div>
						<span className="text-3xl font-black tracking-tighter">{profile.karis ?? 0}</span>
					</div>
				</motion.div>
				<Star className="absolute -bottom-6 -left-6 w-40 h-40 text-white/5 rotate-12" />
			</motion.div>

			<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
				<div className="md:col-span-2 space-y-6">
					<section className="bg-white p-8 rounded-[2rem] border border-spanish shadow-sm relative overflow-hidden">
						<div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
							<h3 className="text-irish font-black uppercase text-[10px] tracking-[0.2em] flex items-center gap-3">
								<span className="p-2 bg-irish/5 rounded-lg">
									<User className="w-4 h-4" />
								</span>
								Información de la Cuenta
							</h3>
							<motion.button
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
								onClick={() => setIsModalOpen(true)}
								className="bg-spanish/20 hover:bg-spanish/40 text-irish px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-spanish transition-colors cursor-pointer"
							>
								Actualizar Perfil
							</motion.button>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-12">
							<DataField label="Nombre Completo" value={profile.name ?? '---'} />
							<DataField label="DNI / Documento" value={profile.dni ?? 'No registrado'} />
							<DataField label="Correo Electrónico" value={profile.email ?? '---'} />
							<DataField label="Teléfono / WhatsApp" value={profile.phone ?? 'No registrado'} />
						</div>
					</section>

					<section className="bg-white p-8 rounded-[2rem] border border-spanish shadow-sm">
						<h3 className="text-irish font-black uppercase text-[10px] tracking-[0.2em] mb-4 flex items-center gap-3">
							<MapPin className="w-4 h-4" /> Dirección de Entrega
						</h3>
						<p className="text-sm text-beaver font-medium italic">
							{profile.address || 'Personaliza tu dirección para pedidos más rápidos.'}
						</p>
					</section>
				</div>

				{/* Status Prime con "Próximamente" */}
				<div className="md:col-span-1">
					<div
						className={`h-full p-8 rounded-[2.5rem] border-2 flex flex-col justify-between transition-all duration-500 ${
							profile.isPrime ? 'border-reno bg-reno/5 shadow-xl' : 'border-spanish bg-muted/10 opacity-90'
						}`}
					>
						<div className="relative">
							{!profile.isPrime && (
								<div className="absolute -top-4 -right-4 bg-mojo text-white text-[8px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 shadow-lg animate-bounce">
									<Clock size={10} /> PRÓXIMAMENTE
								</div>
							)}
							<div className="flex justify-between items-center mb-6">
								<div className={`p-4 rounded-2xl ${profile.isPrime ? 'bg-reno text-white' : 'bg-beaver/20 text-beaver'}`}>
									<Star className={`w-8 h-8 ${profile.isPrime ? 'fill-white' : ''}`} />
								</div>
							</div>

							<h4 className="text-irish font-black text-2xl tracking-tighter">Inkari Prime</h4>
							<p className="text-xs text-beaver mt-4 font-medium leading-relaxed">
								{profile.isPrime
									? `Beneficios activos hasta el ${profile.primeValidUntil ? new Date(profile.primeValidUntil).toLocaleDateString() : '---'}.`
									: 'Estamos preparando beneficios exclusivos: envíos gratis, regalos y doble puntaje en cada compra.'}
							</p>
						</div>

						<button
							disabled={!profile.isPrime}
							className={`w-full mt-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
								profile.isPrime
									? 'bg-irish text-white hover:bg-irish/90 shadow-lg shadow-irish/20'
									: 'bg-beaver/10 text-beaver cursor-not-allowed border border-beaver/20'
							}`}
						>
							{profile.isPrime ? 'Gestionar Membresía' : 'Suscripciones cerradas'}
						</button>
					</div>
				</div>
			</div>
			<EditProfileModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} initialData={profile} />
		</motion.div>
	);
}

function DataField({ label, value }: { label: string; value: string | undefined | null }) {
	return (
		<div className="space-y-1 group">
			<label className="text-[9px] text-beaver font-black uppercase tracking-widest transition-colors group-hover:text-reno">
				{label}
			</label>
			<p className="text-sm font-bold text-irish tracking-tight">{value ?? '---'}</p>
			<div className="h-0.5 w-8 bg-spanish/30 rounded-full transition-all group-hover:w-full group-hover:bg-reno/30" />
		</div>
	);
}
