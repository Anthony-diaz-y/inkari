'use client';

import { useState } from 'react';
import { Plus, Search, Trash2, Ticket, Power, PowerOff, Calendar, Copy, Check, TicketMinus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCoupons } from '../hooks/Coupon/useCoupons';
import { Coupon } from '../types/coupon.types';
import { addHours, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { CouponDialog } from '../components/Coupon/CouponDialog';
import { DeleteDialog } from '../components/Coupon/DeleteDialog';
import { toast } from 'sonner';
import { cn } from '@/shared/lib/utils';

export const CouponContainer = () => {
	const { coupons, loading, deleteCoupon, toggleCoupon, saveCoupon } = useCoupons();

	const [searchQuery, setSearchQuery] = useState('');
	const [statusFilter, setStatusFilter] = useState('all');
	const [copiedCode, setCopiedCode] = useState<string | null>(null);

	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [couponToDelete, setCouponToDelete] = useState<Coupon | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);

	const filteredCoupons = coupons.filter((c) => {
		const matchesSearch = c.code.toLowerCase().includes(searchQuery.toLowerCase());
		const matchesStatus =
			statusFilter === 'all' || (statusFilter === 'active' && c.isActive) || (statusFilter === 'inactive' && !c.isActive);
		return matchesSearch && matchesStatus;
	});

	const handleCopy = (code: string) => {
		navigator.clipboard.writeText(code);
		setCopiedCode(code);
		toast.success(`Código ${code} copiado`);
		setTimeout(() => setCopiedCode(null), 2000);
	};

	const handleSave = async (data: any) => {
		await saveCoupon(data);
		setIsDialogOpen(false);
	};

	const openDeleteDialog = (coupon: Coupon) => {
		setCouponToDelete(coupon);

		setIsDeleteDialogOpen(true);
	};

	const handleDeleteConfirm = async () => {
		if (!couponToDelete) return;
		setIsDeleting(true);
		try {
			await deleteCoupon(couponToDelete.id);
			setIsDeleteDialogOpen(false);
		} finally {
			setIsDeleting(false);
			setCouponToDelete(null);
		}
	};

	return (
		<>
			<div className="mb-6">
				<h2 className="text-3xl font-bold text-foreground">Cupones</h2>
				<p className="text-sm text-muted-foreground mt-1">Gestiona los descuentos exclusivos de Inkari</p>
			</div>

			<Card className="p-6 mb-6">
				<div className="flex flex-col md:flex-row gap-4">
					<div className="flex-1 relative">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
						<Input
							placeholder="Buscar por código (ej: INKARI2026)..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="pl-10 bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032]"
						/>
					</div>

					<Select value={statusFilter} onValueChange={setStatusFilter}>
						<SelectTrigger className="w-full md:w-[200px] bg-[#FBF9F4] border-[#e1ceb2]">
							<SelectValue placeholder="Filtrar por estado" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">Todos los estados</SelectItem>
							<SelectItem value="active">Activos</SelectItem>
							<SelectItem value="inactive">Inactivos</SelectItem>
						</SelectContent>
					</Select>

					<Button onClick={() => setIsDialogOpen(true)} className="bg-[#5B3C29] hover:bg-[#5B3C29]/90 text-white font-medium">
						<Plus className="h-4 w-4 mr-2" />
						Crear Cupón
					</Button>
				</div>
				<div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
					<div className="text-center p-3 bg-[#F2EDE3] rounded-lg border border-[#e1ceb2]/50 shadow-sm">
						<p className="text-2xl font-bold text-[#342419]">{coupons.length}</p>
						<p className="text-xs font-medium text-[#857162] uppercase tracking-wider">Total Cupones</p>
					</div>
					<div className="text-center p-3 bg-green-50 rounded-lg border border-green-100 shadow-sm">
						<p className="text-2xl font-bold text-green-700">{coupons.filter((c) => c.isActive).length}</p>
						<p className="text-xs font-medium text-green-600/80 uppercase tracking-wider">Activos</p>
					</div>
					<div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-100 shadow-sm">
						<p className="text-2xl font-bold text-gray-600">{coupons.filter((c) => !c.isActive).length}</p>
						<p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Inactivos</p>
					</div>
				</div>
			</Card>

			<Card className="overflow-hidden border-[#e1ceb2]">
				<Table>
					<TableHeader className="bg-[#F2EDE3]">
						<TableRow>
							<TableHead className="text-[#5E3E2B] font-bold">Código</TableHead>
							<TableHead className="text-[#5E3E2B] font-bold">Descuento</TableHead>
							<TableHead className="text-[#5E3E2B] font-bold">Uso</TableHead>
							<TableHead className="text-[#5E3E2B] font-bold">Vence el</TableHead>
							<TableHead className="text-[#5E3E2B] font-bold">Estado</TableHead>
							<TableHead className="text-right text-[#5E3E2B] font-bold">Acciones</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{loading ? (
							<TableRow>
								<TableCell colSpan={6} className="text-center py-20">
									<div className="flex flex-col items-center gap-2">
										<div className="h-8 w-8 border-4 border-[#b76b39] border-t-transparent rounded-full animate-spin" />
										<p className="text-[#857162] font-medium">Cargando cupones de Inkari...</p>
									</div>
								</TableCell>
							</TableRow>
						) : filteredCoupons.length === 0 ? (
							<TableRow>
								<TableCell colSpan={6} className="text-center py-20">
									<div className="flex flex-col items-center justify-center text-muted-foreground gap-3">
										<TicketMinus className="h-12 w-12 text-[#d4c4b0]" />
										<div>
											<p className="text-lg font-semibold text-[#5E3E2B]">No se encontraron cupones</p>
											<p className="text-sm">
												{searchQuery || statusFilter !== 'all'
													? 'Prueba ajustando tus filtros de búsqueda.'
													: 'Comienza creando tu primer cupón de descuento.'}
											</p>
										</div>
										{searchQuery || statusFilter !== 'all' ? (
											<Button
												variant="link"
												onClick={() => {
													setSearchQuery('');
													setStatusFilter('all');
												}}
												className="text-[#b76b39]"
											>
												Limpiar filtros
											</Button>
										) : null}
									</div>
								</TableCell>
							</TableRow>
						) : (
							filteredCoupons.map((coupon) => (
								<TableRow key={coupon.id} className="hover:bg-[#FBF9F4]/50 transition-colors">
									<TableCell>
										<div className="flex items-center gap-3">
											<div className="p-2 bg-[#F2EDE3] rounded-lg">
												<Ticket className="h-4 w-4 text-[#5E3E2B]" />
											</div>
											<span className="font-bold text-[#5E3E2B] tracking-wider">{coupon.code}</span>
											<button
												onClick={() => handleCopy(coupon.code)}
												className="p-1 hover:bg-[#e1ceb2] rounded transition-colors"
												title="Copiar código"
											>
												{copiedCode === coupon.code ? (
													<Check className="h-3 w-3 text-green-600" />
												) : (
													<Copy className="h-3 w-3 text-[#b76b39]" />
												)}
											</button>
										</div>
									</TableCell>
									<TableCell>
										<Badge variant="secondary" className="bg-[#e1ceb2] text-[#5E3E2B] hover:bg-[#e1ceb2]">
											{coupon.type === 'percentage' ? `${coupon.value}%` : `S/ ${coupon.value}`}
										</Badge>
									</TableCell>
									<TableCell className="text-[#857162]">
										<span className="font-semibold text-[#5E3E2B]">{coupon.usedCount}</span>
										<span className="text-xs"> / {coupon.usageLimit}</span>
									</TableCell>
									<TableCell>
										<div className="flex items-center gap-2 text-sm text-[#5E3E2B]">
											<Calendar className="h-3.5 w-3.5 text-[#b76b39]" />
											{format(addHours(parseISO(coupon.expirationDate), 5), 'dd MMM yyyy', { locale: es })}
										</div>
									</TableCell>
									<TableCell>
										<Badge
											className={
												coupon.isActive
													? 'bg-green-100 text-green-800 border-green-200'
													: 'bg-gray-100 text-gray-600 border-gray-200'
											}
										>
											{coupon.isActive ? 'Activo' : 'Inactivo'}
										</Badge>
									</TableCell>
									<TableCell className="text-right">
										<div className="flex gap-2 justify-end">
											{/* Botón de Estado */}
											<Button
												variant="outline"
												size="icon"
												disabled={loading}
												onClick={() => toggleCoupon(coupon.id)}
												title={coupon.isActive ? 'Desactivar cupón' : 'Activar cupón'}
												className={cn(
													'h-9 w-9 transition-all duration-300 border-[#e1ceb2] relative',
													coupon.isActive
														? 'text-amber-700 bg-amber-50/30 hover:bg-orange-100 hover:text-orange-700 hover:border-orange-200'
														: 'text-slate-400 bg-slate-50 hover:bg-green-100 hover:text-green-700 hover:border-green-200',
												)}
											>
												{loading ? (
													<div className="h-4 w-4 border-2 border-[#b76b39] border-t-transparent rounded-full animate-spin" />
												) : coupon.isActive ? (
													<PowerOff className="h-4 w-4 animate-in fade-in zoom-in duration-300" />
												) : (
													<Power className="h-4 w-4 animate-in fade-in zoom-in duration-300" />
												)}
											</Button>

											<Button
												variant="outline"
												size="icon"
												disabled={loading}
												onClick={() => openDeleteDialog(coupon)}
												className="h-9 w-9 border-[#e1ceb2] text-[#92443a] hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-all duration-300"
												title="Eliminar permanentemente"
											>
												<Trash2 className="h-4 w-4" />
											</Button>
										</div>
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</Card>

			<CouponDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} coupon={null} onSave={handleSave} />
			<DeleteDialog
				open={isDeleteDialogOpen}
				onOpenChange={setIsDeleteDialogOpen}
				title="¿Eliminar cupón?"
				description={`Estás a punto de eliminar "${couponToDelete?.code}". Los clientes ya no podrán usar este código.`}
				onConfirm={handleDeleteConfirm}
				loading={isDeleting}
			/>
		</>
	);
};
