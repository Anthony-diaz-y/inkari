'use client';
import { usePathname } from 'next/navigation';

export default function HeroText() {
	const pathname = usePathname();
	const isRegister = pathname.includes('register');
	const isConfirm = pathname.includes('confirm-account');

	const content = {
		title: isConfirm ? 'A un paso del' : isRegister ? 'Únete a la' : 'Tu momento',
		highlight: isConfirm ? 'Aroma' : isRegister ? 'Familia' : 'Inkari',
		description: isConfirm
			? 'Verifica tu cuenta para asegurar que nadie más use tu pasión por el café.'
			: isRegister
				? 'Regístrate para empezar a acumular beneficios y disfrutar de promociones únicas.'
				: 'Inicia sesión para disfrutar de tus beneficios exclusivos y el mejor aroma.',
	};

	return (
		<div className="relative z-10 p-12 text-white max-w-lg mb-8 animate-in fade-in slide-in-from-left-8 duration-1000">
			<h2 className="text-5xl font-extrabold leading-tight tracking-tight drop-shadow-2xl">
				{content.title} <br />
				<span className="text-secondary drop-shadow-none">{content.highlight}</span> comienza aquí.
			</h2>
			<p className="mt-4 text-lg text-white/90 font-medium drop-shadow-lg max-w-sm">{content.description}</p>
		</div>
	);
}
