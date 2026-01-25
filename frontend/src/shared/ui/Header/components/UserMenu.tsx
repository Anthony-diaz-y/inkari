'use client';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { logoutUser } from '@/modules/auth/actions/logout-user-action';
import { User } from '@/modules/auth/schemas';
import { LayoutDashboard, LogOut, Package, User as UserIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UserMenuProps {
	user: User;
}

export const UserMenu = ({ user }: UserMenuProps) => {
	const router = useRouter();

	const initials = user.name
		.split(' ')
		.map((n) => n[0])
		.join('')
		.toUpperCase()
		.slice(0, 2);

	// Definimos quiénes tienen acceso al panel administrativo
	const hasAdminAccess = user.role === 'admin' || user.role === 'encargado';

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					className="relative h-10 w-10 rounded-full border-2 border-[#e1ceb2] hover:bg-[#F2EDE3] transition-all p-0 overflow-hidden"
				>
					<Avatar className="h-full w-full">
						<AvatarFallback className="bg-[#5B3C29] text-white text-[13px] font-bold tracking-tighter">{initials}</AvatarFallback>
					</Avatar>
				</Button>
			</DropdownMenuTrigger>

			<DropdownMenuContent className="w-56 bg-[#FBF9F4] border-[#e1ceb2] shadow-xl rounded-xl" align="end">
				<DropdownMenuLabel className="font-normal py-3">
					<div className="flex flex-col space-y-1">
						<p className="text-sm font-bold leading-none text-[#342419]">{user.name}</p>
						<p className="text-[10px] leading-none text-[#857162] mt-1 uppercase tracking-wider">
							{/* Etiqueta dinámica según el rol real */}
							{user.role === 'admin' ? 'Administrador' : user.role === 'encargado' ? 'Encargado' : 'Cliente Inkari'}
						</p>
					</div>
				</DropdownMenuLabel>

				<DropdownMenuSeparator className="bg-[#e1ceb2]/50" />

				<DropdownMenuItem
					onClick={() => router.push('/client/profile')}
					className="cursor-pointer focus:bg-[#F2EDE3] focus:text-[#5B3C29] py-2.5"
				>
					<UserIcon className="h-4 w-4 mr-2" />
					<span className="text-xs font-semibold">Mi Perfil</span>
				</DropdownMenuItem>

				<DropdownMenuSeparator className="bg-[#e1ceb2]/50" />

				<DropdownMenuItem
					onClick={() => router.push('/client/orders')}
					className="cursor-pointer focus:bg-[#F2EDE3] focus:text-[#5B3C29] py-2.5"
				>
					<Package className="h-4 w-4 mr-2" />
					<span className="text-xs font-semibold">Mis Pedidos</span>
				</DropdownMenuItem>

				{/* VALIDACIÓN DE PANEL: Solo visible para personal autorizado */}
				{hasAdminAccess && (
					<DropdownMenuItem
						onClick={() => router.push('/admin/dashboard')}
						className="cursor-pointer focus:bg-[#F2EDE3] focus:text-[#5B3C29] py-2.5 text-[#B76B39]"
					>
						<LayoutDashboard className="h-4 w-4 mr-2" />
						<span className="text-xs font-bold">Panel de Control</span>
					</DropdownMenuItem>
				)}

				<DropdownMenuSeparator className="bg-[#e1ceb2]/50" />

				<DropdownMenuItem
					onClick={() => logoutUser()}
					className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700 py-2.5"
				>
					<LogOut className="h-4 w-4 mr-2" />
					<span className="text-xs font-bold">Cerrar sesión</span>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
