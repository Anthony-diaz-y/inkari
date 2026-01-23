import HeroText from '@/modules/auth/components/HeroText';
import Logo from '@/modules/auth/components/ui/Logo';
import ToastNotification from '@/modules/auth/components/ui/ToastNotification';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function AuthLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<>
			<div className="flex min-h-screen bg-background">
				{/* LADO IZQUIERDO: Visual Hero */}
				<div className="hidden lg:relative lg:flex lg:w-1/2 items-end justify-start overflow-hidden">
					{/* Imagen de fondo */}
					<div className="absolute inset-0 bg-auth bg-cover bg-center transition-transform duration-10000 hover:scale-105" />

					{/* Capas de degradado */}
					<div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-background" />

					{/* LOGO */}
					<div className="absolute top-12 left-12 drop-shadow-[0_5px_15px_rgba(0,0,0,0.6)] brightness-150 saturate-150">
						<Logo />
					</div>

					{/* FRASE */}
					<HeroText />
				</div>

				{/* LADO DERECHO: Formulario */}
				<div className="w-full lg:w-1/2 flex flex-col relative">
					<nav className="p-6">
						<Link
							href="/"
							className="group inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
						>
							<div className="mr-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-border group-hover:border-primary transition-all">
								<ArrowLeft size={14} />
							</div>
							Volver al Inicio
						</Link>
					</nav>

					{/* Contenedor del Formulario */}
					<div className="flex-1 flex items-center justify-center p-8 lg:p-16">
						<div className="w-full max-w-[440px] animate-in fade-in slide-in-from-bottom-4 duration-700">{children}</div>
					</div>
				</div>
			</div>

			<ToastNotification />
		</>
	);
}
