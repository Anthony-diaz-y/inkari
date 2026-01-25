'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { User as UserIcon, Package, ChevronRight, LayoutDashboard, LogOut, Loader2 } from 'lucide-react';
import { logoutUser } from '@/modules/auth/actions/logout-user-action';
import { useAuthStore } from '@/modules/auth/store/authStore';
import { useEffect, useState } from 'react';
import { InkariLoading } from '@/shared/ui/InkariLoading';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();
	const router = useRouter();
	const { user, checkAuth, isLoading, isAuthenticated } = useAuthStore();
	const [isReady, setIsReady] = useState(false);

	useEffect(() => {
		const initAuth = async () => {
			await checkAuth();
			setIsReady(true);
		};
		initAuth();
	}, [checkAuth]);

	// Redirección si no está autenticado después de verificar
	useEffect(() => {
		if (isReady && !isLoading && !isAuthenticated) {
			// Capturamos a dónde quería ir el usuario
			const callbackUrl = encodeURIComponent(pathname);

			// Lo mandamos al login con la ruta de retorno
			router.replace(`/auth/login?callbackUrl=${callbackUrl}`);
		}
	}, [isReady, isLoading, isAuthenticated, router, pathname]);

	// Si está verificando la sesión, mostramos un loader centrado
	if (!isReady || isLoading) {
		return (
			<div className="min-h-[60vh] flex items-center justify-center">
				<InkariLoading />
			</div>
		);
	}

	// Si no está autenticado (y ya terminó de cargar), no renderizamos nada (el useEffect hará el redirect)
	if (!isAuthenticated) return null;

	const hasAdminAccess = user?.role === 'admin' || user?.role === 'encargado';

	const MENU_ITEMS = [
		{ id: 'profile', label: 'Mi Perfil', href: '/client/profile', icon: UserIcon },
		{ id: 'orders', label: 'Mis Pedidos', href: '/client/orders', icon: Package },
	];

	return (
		<div className="max-w-7xl mx-auto px-4 py-6 lg:py-10 font-poppins">
			<div className="flex flex-col lg:flex-row gap-8">
				{/* Sidebar / Mobile Nav */}
				<aside className="w-full lg:w-64 flex-shrink-0">
					<div className="lg:sticky lg:top-24 space-y-4">
						{/* Título - Oculto en móvil */}
						<h2 className="hidden lg:block px-4 text-[10px] font-black uppercase tracking-[0.2em] text-beaver mb-4">Mi Cuenta</h2>

						{/* Navegación: Horizontal en móvil, Vertical en escritorio */}
						<nav className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
							{MENU_ITEMS.map((item) => {
								const Icon = item.icon;
								const isActive = pathname === item.href;

								return (
									<Link key={item.id} href={item.href} className="flex-shrink-0 lg:w-full">
										<motion.div
											whileTap={{ scale: 0.95 }}
											className={`
                        relative flex items-center gap-3 px-5 py-3 lg:p-4 rounded-2xl transition-all duration-300
                        ${isActive ? 'bg-irish text-white shadow-lg' : 'bg-spanish/10 lg:bg-transparent hover:bg-spanish/20 text-irish'}
                      `}
										>
											<Icon className={`w-4 h-4 lg:w-5 lg:h-5 ${isActive ? 'text-reno' : 'text-beaver'}`} />
											<span className="text-xs lg:text-sm font-bold whitespace-nowrap">{item.label}</span>

											{isActive && (
												<motion.div layoutId="active-pill" className="hidden lg:block absolute right-4">
													<ChevronRight className="w-4 h-4 text-reno" />
												</motion.div>
											)}
										</motion.div>
									</Link>
								);
							})}

							{/* Botón Admin en móvil: Más compacto */}
							<AnimatePresence>
								{hasAdminAccess && (
									<Link href="/admin/dashboard" className="flex-shrink-0 lg:w-full lg:mt-4">
										<motion.div
											initial={{ opacity: 0 }}
											animate={{ opacity: 1, scale: 1 }}
											className="flex items-center gap-3 px-5 py-3 lg:p-4 rounded-2xl border border-reno/30 border-dashed text-[#B76B39] bg-reno/5"
										>
											<LayoutDashboard className="w-4 h-4 lg:w-5 lg:h-5" />
											<span className="text-xs lg:text-sm font-bold whitespace-nowrap">Panel</span>
										</motion.div>
									</Link>
								)}
							</AnimatePresence>
						</nav>

						{/* Botón Logout: Oculto en el nav horizontal móvil para evitar clics accidentales */}
						{/* Se mantiene visible solo en escritorio dentro del aside */}
						<div className="hidden lg:block mt-8 pt-4 border-t border-spanish/30">
							<motion.button
								whileHover={{ x: 4, color: '#ef4444' }}
								onClick={() => logoutUser()}
								className="w-full flex items-center gap-3 p-4 text-beaver font-bold text-sm rounded-2xl transition-all cursor-pointer"
							>
								<LogOut className="w-5 h-5" />
								Cerrar Sesión
							</motion.button>
						</div>
					</div>
				</aside>

				{/* Contenido Principal */}
				<main className="flex-1 min-w-0">
					<motion.div
						key={pathname}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.3 }}
					>
						{children}
					</motion.div>
				</main>
			</div>
		</div>
	);
}
