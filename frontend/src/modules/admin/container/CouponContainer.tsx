'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { sileo } from 'sileo';
import { CouponDialog } from '../components/Coupon/CouponDialog';
import { CouponTable } from '../components/Coupon/CouponTable';
import { DeleteDialog } from '../components/Coupon/DeleteDialog';
import { CuponesSkeleton } from '../components/Skeletons/CuponesSkeleton';
import { useCoupons } from '../hooks/Coupon/useCoupons';
import { Coupon } from '../types/coupon.types';

export const CouponContainer = () => {
	const { coupons, loading, deleteCoupon, toggleCoupon, saveCoupon } = useCoupons();

	const [mounted, setMounted] = useState(false);
	const [searchQuery, setSearchQuery] = useState('');
	const [statusFilter, setStatusFilter] = useState('all');
	const [copiedCode, setCopiedCode] = useState<string | null>(null);

	// Dialog crear/editar
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [couponToEdit, setCouponToEdit] = useState<Coupon | null>(null); // ← null = crear, Coupon = editar

	// Dialog eliminar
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
		sileo.success({ title: 'Código copiado', description: `El código "${code}" ha sido copiado al portapapeles.` });
		setTimeout(() => setCopiedCode(null), 2000);
	};

	// Abrir dialog en modo CREAR
	const openCreateDialog = () => {
		setCouponToEdit(null);
		setIsDialogOpen(true);
	};

	// Abrir dialog en modo EDITAR
	const openEditDialog = (coupon: Coupon) => {
		setCouponToEdit(coupon);
		setIsDialogOpen(true);
	};

	const handleSave = async (data: any) => {
		// saveCoupon recibe el id opcional para saber si es create o update
		await saveCoupon({ ...data, id: couponToEdit?.id });
		setCouponToEdit(null);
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

	useEffect(() => {
		setMounted(true);
	}, []);

	if (!mounted)
		return (
			<div className="p-4">
				<CuponesSkeleton mounted={false} />
			</div>
		);
	if (loading && coupons.length === 0)
		return (
			<div className="p-4">
				<CuponesSkeleton mounted={true} />
			</div>
		);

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

					<Button onClick={openCreateDialog} className="bg-[#5B3C29] hover:bg-[#5B3C29]/90 text-white font-medium">
						<Plus className="h-4 w-4 mr-2" />
						Crear Cupón
					</Button>
				</div>

				{/* Stats */}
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
				{loading && coupons.length > 0 ? (
					<CuponesSkeleton mounted={true} hideHeader={true} />
				) : (
					<CouponTable
						filteredCoupons={filteredCoupons}
						handleCopy={handleCopy}
						copiedCode={copiedCode}
						openDeleteDialog={openDeleteDialog}
						openEditDialog={openEditDialog} // ← nuevo
						toggleCoupon={toggleCoupon}
						loading={loading}
						searchQuery={searchQuery}
						setSearchQuery={setSearchQuery}
						setStatusFilter={setStatusFilter}
						statusFilter={statusFilter}
					/>
				)}
			</Card>

			{/* Dialog crear/editar — reutiliza el mismo componente */}
			<CouponDialog
				open={isDialogOpen}
				onOpenChange={(open) => {
					setIsDialogOpen(open);
					if (!open) setCouponToEdit(null); // limpiar al cerrar
				}}
				coupon={couponToEdit} // null = crear, Coupon = editar
				onSave={handleSave}
			/>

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
