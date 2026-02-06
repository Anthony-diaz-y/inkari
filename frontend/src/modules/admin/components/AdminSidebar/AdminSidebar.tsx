'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
	LayoutDashboard,
	FolderTree,
	Package,
	ChevronLeft,
	ChevronRight,
	Settings,
	Boxes,
	Scaling,
	BadgePercent,
	TicketPercent,
	DollarSign,
	ChevronDown,
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { UserProfile } from '../UserProfile';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { useEffect, useState } from 'react';

// interface NavItem {
// 	label: string;
// 	href: string;
// 	icon: React.ComponentType<{ className?: string }>;
// }

// const navItems: NavItem[] = [
// 	{
// 		label: 'Dashboard',
// 		href: '/admin/dashboard',
// 		icon: LayoutDashboard,
// 	},
// 	{
// 		label: 'Productos',
// 		href: '/admin/productos',
// 		icon: Boxes,
// 	},
// 	{
// 		label: 'Categorías',
// 		href: '/admin/categorias',
// 		icon: FolderTree,
// 	},
// 	{
// 		label: 'Tamaños',
// 		href: '/admin/tamanos',
// 		icon: Scaling,
// 	},
// 	{
// 		label: 'Opciones Personalizadas',
// 		href: '/admin/opcionespersonalizados',
// 		icon: Package,
// 	},
// 	{
// 		label: 'Personalizados',
// 		href: '/admin/personalizados',
// 		icon: Package,
// 	},

// 	{
// 		label: 'Cupones',
// 		href: '/admin/coupons',
// 		icon: TicketPercent,
// 	},
// 	{
// 		label: 'Ordenes',
// 		href: '/admin/orders',
// 		icon: DollarSign,
// 	},
// ];

interface NavItem {
	label: string;
	href?: string;
	icon: React.ComponentType<{ className?: string }>;
	subItems?: { label: string; href: string }[];
}

const navItems: NavItem[] = [
	{ label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
	{
		label: 'Catálogo',
		icon: Boxes,
		subItems: [
			{ label: 'Productos', href: '/admin/productos' },
			{ label: 'Categorías', href: '/admin/categorias' },
			
		],
	},
	{
		label: 'Personalización',
		icon: Package,
		subItems: [
			{ label: 'Tamaños', href: '/admin/tamanos' },
			{ label: 'Opciones Per.', href: '/admin/opcionespersonalizados' },
			{ label: 'Personalizados', href: '/admin/personalizados' },
		],
	},
	{ label: 'Cupones', href: '/admin/coupons', icon: TicketPercent },
	{ label: 'Ordenes', href: '/admin/orders', icon: DollarSign },
];

interface AdminSidebarProps {
	isCollapsed: boolean;
	onToggle: () => void;
	skipTransition?: boolean;
}

export const AdminSidebar = ({ isCollapsed, onToggle, skipTransition }: AdminSidebarProps) => {
	const pathname = usePathname();
	const { user } = useCurrentUser();
	const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

	useEffect(() => {
		navItems.forEach((item) => {
			if (item.subItems?.some((sub) => pathname === sub.href)) {
				setOpenMenus((prev) => ({ ...prev, [item.label]: true }));
			}
		});
	}, [pathname]);

	const toggleSubmenu = (label: string) => {
		setOpenMenus((prev) => ({ ...prev, [label]: !prev[label] }));
	};

	return (
		<aside
			className={cn(
				'bg-sidebar border-r border-sidebar-border h-screen fixed top-0 left-0 flex flex-col shadow-lg overflow-x-hidden flex-shrink-0 z-50',
				// Only apply transition when allowed
				!skipTransition && 'transition-all duration-300 ease-in-out',
				isCollapsed ? 'w-20' : 'w-64',
			)}
		>
			{/* Header con Logo y Toggle */}
			<div className={cn('p-6 border-b border-sidebar-border', isCollapsed && 'px-3 py-4')}>
				<div className={cn('flex items-center', isCollapsed ? 'justify-center' : 'justify-between gap-3')}>
					{!isCollapsed && (
						<div className="flex items-center gap-4 flex-1 group/logo">
							<Image src="/logo-inkari.png" alt="Logo Inkari" width={48} height={48} priority />
							<h1 className="text-lg font-bold text-sidebar-foreground tracking-tight leading-none">Inkari</h1>
						</div>
					)}

					<Button
						variant="ghost"
						size="icon"
						onClick={onToggle}
						className={cn(
							'h-8 w-8 hover:bg-sidebar-primary/10 hover:text-sidebar-primary transition-colors',
							isCollapsed && 'mx-auto',
						)}
						aria-label={isCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
					>
						{isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
					</Button>
				</div>
			</div>

			{/* Navigation */}
			<div className="flex-1 overflow-y-auto overflow-x-hidden p-4 scrollbar-hide">
				<nav className="space-y-1">
					{navItems.map((item) => {
						const Icon = item.icon;
						const hasSubItems = !!item.subItems;
						const isOpen = openMenus[item.label];
						const isActive = item.href ? pathname === item.href : item.subItems?.some((s) => pathname === s.href);

						return (
							<div key={item.label}>
								{item.href ? (
									<Link
										href={item.href}
										className={cn(
											'flex items-center gap-3 rounded-lg text-sm font-medium transition-all px-4 py-3 group relative',
											isActive
												? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-md'
												: 'text-sidebar-foreground/70 hover:bg-sidebar-accent/10',
											isCollapsed && 'justify-center px-3',
										)}
									>
										<Icon className="h-5 w-5 shrink-0" />
										{!isCollapsed && <span className="truncate">{item.label}</span>}
									</Link>
								) : (
									/* Renderizado de Submenú */
									<>
										<button
											onClick={() => !isCollapsed && toggleSubmenu(item.label)}
											className={cn(
												'flex items-center gap-3 rounded-lg text-sm font-medium transition-all px-4 py-3 w-full group relative',
												isActive ? 'text-sidebar-primary font-bold' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/10',
												isCollapsed && 'justify-center px-3',
											)}
										>
											<Icon className="h-5 w-5 shrink-0" />
											{!isCollapsed && (
												<>
													<span className="truncate flex-1 text-left">{item.label}</span>
													<ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
												</>
											)}
										</button>
										{!isCollapsed && isOpen && (
											<div className="ml-9 mt-1 space-y-1 border-l-2 border-sidebar-border/50 pl-2">
												{item.subItems?.map((sub) => (
													<Link
														key={sub.href}
														href={sub.href}
														className={cn(
															'block py-2 px-3 text-xs rounded-md transition-colors',
															pathname === sub.href
																? 'text-sidebar-primary font-bold bg-sidebar-primary/5'
																: 'text-sidebar-foreground/60 hover:text-sidebar-foreground',
														)}
													>
														{sub.label}
													</Link>
												))}
											</div>
										)}
									</>
								)}
							</div>
						);
					})}
				</nav>
			</div>

			{/* Footer con Perfil de Usuario */}
			<div className="p-4 border-t border-sidebar-border overflow-visible">
				<UserProfile user={user} isCollapsed={isCollapsed} />
			</div>
		</aside>
	);
};
