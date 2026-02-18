import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/shared/lib/utils';
import { addHours, format, parseISO } from 'date-fns';
import { Calendar, Check, Copy, Pencil, Power, PowerOff, Ticket, TicketMinus, Trash2 } from 'lucide-react';
import { Coupon } from '../../types/coupon.types';
import { Badge } from '@/components/ui/badge';
import { es } from 'date-fns/locale';

interface Props {
	loading: boolean;
	filteredCoupons: Coupon[];
	searchQuery: string;
	statusFilter: string;
	setSearchQuery: (query: string) => void;
	setStatusFilter: (status: string) => void;
	copiedCode: string | null;
	handleCopy: (code: string) => void;
	toggleCoupon: (id: number) => void;
	openDeleteDialog: (coupon: Coupon) => void;
	openEditDialog: (coupon: Coupon) => void; // ← nuevo
}

export const CouponTable = ({
	copiedCode,
	filteredCoupons,
	handleCopy,
	loading,
	openDeleteDialog,
	openEditDialog,
	searchQuery,
	setSearchQuery,
	setStatusFilter,
	statusFilter,
	toggleCoupon,
}: Props) => {
	return (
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
								{(searchQuery || statusFilter !== 'all') && (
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
								)}
							</div>
						</TableCell>
					</TableRow>
				) : (
					filteredCoupons.map((coupon) => (
						<TableRow key={coupon.id} className="hover:bg-[#FBF9F4]/50 transition-colors">
							{/* Código */}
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

							{/* Descuento */}
							<TableCell>
								<Badge variant="secondary" className="bg-[#e1ceb2] text-[#5E3E2B] hover:bg-[#e1ceb2]">
									{coupon.type === 'percentage' ? `${coupon.value}%` : `S/ ${coupon.value}`}
								</Badge>
							</TableCell>

							{/* Uso */}
							<TableCell className="text-[#857162]">
								<span className="font-semibold text-[#5E3E2B]">{coupon.usedCount}</span>
								<span className="text-xs"> / {coupon.usageLimit ?? '∞'}</span>
							</TableCell>

							{/* Vencimiento */}
							<TableCell>
								<div className="flex items-center gap-2 text-sm text-[#5E3E2B]">
									<Calendar className="h-3.5 w-3.5 text-[#b76b39]" />
									{format(addHours(parseISO(coupon.expirationDate), 5), 'dd MMM yyyy', { locale: es })}
								</div>
							</TableCell>

							{/* Estado */}
							<TableCell>
								<Badge
									className={
										coupon.isActive ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'
									}
								>
									{coupon.isActive ? 'Activo' : 'Inactivo'}
								</Badge>
							</TableCell>

							{/* Acciones */}
							<TableCell className="text-right">
								<div className="flex gap-2 justify-end">
									{/* Editar ← nuevo */}
									<Button
										variant="outline"
										size="icon"
										disabled={loading}
										onClick={() => openEditDialog(coupon)}
										title="Editar cupón"
										className="h-9 w-9 border-[#e1ceb2] text-[#5E3E2B] hover:bg-[#e1ceb2]/50 hover:text-[#5E3E2B] transition-all duration-200"
									>
										<Pencil className="h-4 w-4" />
									</Button>

									{/* Toggle estado */}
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
											<PowerOff className="h-4 w-4" />
										) : (
											<Power className="h-4 w-4" />
										)}
									</Button>

									{/* Eliminar */}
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
	);
};
