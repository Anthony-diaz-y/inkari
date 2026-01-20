'use client';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Menu, Search, ShoppingBasket } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User } from '../../../modules/auth/schemas/index';
import { HEADER_CONFIG } from './constants';
import {
	HEADER_CONTAINER,
	HEADER_INNER,
	HEADER_LEFT,
	HEADER_RIGHT,
	HEADER_ROW,
	LOCATION_LABEL,
	LOCATION_LINK,
	LOGIN_BUTTON,
	LOGO_WRAPPER,
	MOBILE_TRIGGER,
	NAV_DESKTOP,
	NAV_ITEM,
	REGISTER_BUTTON,
	SHEET_AUTH_BUTTON,
	SHEET_BODY,
	SHEET_CONTENT,
	SHEET_DIVIDER,
	SHEET_LINK,
	SHEET_LOCATION_LINK,
	SHEET_REGISTER_BUTTON,
} from './styles';
import { logoutUser } from '@/modules/auth/actions/logout-user-action';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/modules/cart/store/cartStore';

interface Props {
	user: User | null;
}

const Header = ({ user }: Props) => {
	const router = useRouter();

	const totalItems = useCartStore((state) => state.getTotalItems());

	const [mounted, setMounted] = useState(false);
	useEffect(() => {
		setMounted(true);
	}, []);

	return (
		<header className={HEADER_CONTAINER}>
			<div className={HEADER_INNER}>
				<div className={HEADER_ROW}>
					{/* Logo + Desktop Links */}
					<div className={HEADER_LEFT}>
						<Link href={HEADER_CONFIG.PATHS.HOME} className={LOGO_WRAPPER}>
							<Image src={HEADER_CONFIG.LOGO.DEFAULT} alt={HEADER_CONFIG.LOGO.ALT} width={80} height={90} priority />
						</Link>

						<nav className={NAV_DESKTOP}>
							<Link href={HEADER_CONFIG.PATHS.MENU} className={NAV_ITEM}>
								MENÚ
							</Link>
							<Link href={HEADER_CONFIG.PATHS.STORE} className={NAV_ITEM}>
								TIENDAS
							</Link>
						</nav>
					</div>

					{/* Desktop Actions */}
					<div className={HEADER_RIGHT}>
						<a href={HEADER_CONFIG.PATHS.FIND_STORE} className={LOCATION_LINK}>
							<Search className="h-5 w-5" />
							<span className={LOCATION_LABEL}>Encuentra tu tienda</span>
						</a>

						{/* Link al Carrito - Desktop */}
						<Link href={HEADER_CONFIG.PATHS.CART} className="p-2 hover:bg-black/5 rounded-full transition-colors relative group">
							<ShoppingBasket className="h-6 w-6 text-gray-700 group-hover:text-primary transition-colors" />

							{/* Badge Dinámico */}
							{mounted && totalItems > 0 && (
								<span className="absolute top-0 right-0 bg-reno text-white text-[10px] font-black h-5 w-5 flex items-center justify-center rounded-full border-2 border-background animate-in zoom-in duration-300">
									{totalItems}
								</span>
							)}
						</Link>

						<div>
							{user ? (
								<div className="flex gap-3 items-center">
									<span className={NAV_ITEM}>Hola, {user.name}</span>
									<Button variant="outline" className={LOGIN_BUTTON} onClick={() => logoutUser()}>
										Cerrar sesión
									</Button>
								</div>
							) : (
								<div className="flex gap-3 items-center">
									<Button variant="outline" className={LOGIN_BUTTON} onClick={() => router.push(HEADER_CONFIG.PATHS.LOGIN)}>
										Iniciar sesión
									</Button>
									<Button className={REGISTER_BUTTON} onClick={() => router.push(HEADER_CONFIG.PATHS.REGISTER)}>
										Regístrate
									</Button>
								</div>
							)}
						</div>
					</div>

					{/* Mobile Menu */}
					<Sheet>
						<SheetTrigger asChild>
							<Button size="icon" variant="ghost" className={`${MOBILE_TRIGGER} relative`}>
								<Menu className="h-6 w-6" />
								{/* Badge en el menú hamburguesa si hay items */}
								{mounted && totalItems > 0 && (
									<span className="absolute top-1 right-1 bg-reno w-2.5 h-2.5 rounded-full border border-background shadow-sm" />
								)}
							</Button>
						</SheetTrigger>
						<SheetContent side="right" className={SHEET_CONTENT}>
							<VisuallyHidden>
								<SheetTitle>Menú móvil</SheetTitle>
							</VisuallyHidden>

							<div className={SHEET_BODY}>
								<Link href={HEADER_CONFIG.PATHS.MENU} className={SHEET_LINK}>
									MENÚ
								</Link>
								<Link href={HEADER_CONFIG.PATHS.STORE} className={SHEET_LINK}>
									TIENDAS
								</Link>

								{/* Link al Carrito - Mobile */}
								<Link href={HEADER_CONFIG.PATHS.CART} className={SHEET_LINK + ' flex items-center justify-between group'}>
									<div className="flex items-center gap-2">
										<ShoppingBasket className="h-5 w-5" />
										CARRITO
									</div>
									{mounted && totalItems > 0 && (
										<span className="bg-reno text-white text-xs font-black px-2.5 py-0.5 rounded-full shadow-lg shadow-reno/20">
											{totalItems} items
										</span>
									)}
								</Link>

								<div className={SHEET_DIVIDER}>
									<Link href={HEADER_CONFIG.PATHS.FIND_STORE} className={SHEET_LOCATION_LINK}>
										<Search className="h-5 w-5" />
										<span className="font-bold">Encuentra tu tienda</span>
									</Link>
								</div>

								{user ? (
									<div className="flex flex-col gap-3 mt-4 justify-center">
										<span className={`${NAV_ITEM} text-center`}>Hola, {user.name}</span>
										<Button variant="outline" className={LOGIN_BUTTON} onClick={() => logoutUser()}>
											Cerrar sesión
										</Button>
									</div>
								) : (
									<div className="flex flex-col gap-3 mt-4">
										<Link href="/auth/login">
											<Button variant="outline" className={SHEET_AUTH_BUTTON}>
												Iniciar sesión
											</Button>
										</Link>
										<Button className={SHEET_REGISTER_BUTTON}>Regístrate</Button>
									</div>
								)}
							</div>
						</SheetContent>
					</Sheet>
				</div>
			</div>
		</header>
	);
};

export default Header;
