'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CouponFormValues, couponSchema } from '../../schemas/coupon.schema';
import { Coupon } from '../../types/coupon.types';
import { InkariDatePicker } from './InkariDatePicker';

interface Props {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	coupon: Coupon | null;
	onSave: (data: CouponFormValues & { id?: number }) => Promise<void>;
}

export const CouponDialog = ({ open, onOpenChange, coupon, onSave }: Props) => {
	const {
		register,
		handleSubmit,
		reset,
		setValue,
		watch,
		formState: { errors, isSubmitting },
	} = useForm<CouponFormValues>({
		resolver: zodResolver(couponSchema),
		defaultValues: {
			code: '',
			type: 'percentage',
			value: 0,
			expirationDate: '',
			usageLimit: 1,
			minPurchaseAmount: 0,
			maxDiscountAmount: 0,
		},
	});

	const selectedType = watch('type');

	useEffect(() => {
		if (coupon && open) {
			reset({
				code: coupon.code,
				type: coupon.type,
				value: Number(coupon.value),
				expirationDate: coupon.expirationDate.split('T')[0],
				usageLimit: Number(coupon.usageLimit),
				minPurchaseAmount: Number(coupon.minPurchaseAmount),
				maxDiscountAmount: Number(coupon.maxDiscountAmount),
			});
		}
	}, [coupon, reset, open]);

	const onSubmit = async (data: CouponFormValues) => {
		try {
			await onSave(data);
			reset();
		} catch (error) {
			console.error('Error al guardar:', error);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[500px] bg-card">
				<DialogHeader>
					<DialogTitle className="text-2xl font-bold text-primary">{coupon ? 'Editar Cupón' : 'Nuevo Cupón'}</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
					<div className="grid grid-cols-2 gap-4">
						{/* Código */}
						<div className="flex flex-col gap-2">
							<Label htmlFor="code">Código</Label>
							<Input id="code" placeholder="EJ: COFFEE2026" {...register('code')} className="uppercase" />
							{errors.code && <span className="text-xs text-destructive">{errors.code.message}</span>}
						</div>

						{/* Tipo */}
						<div className="flex flex-col gap-2">
							<Label>Tipo de Descuento</Label>
							<Select onValueChange={(val: 'percentage' | 'fixed') => setValue('type', val)} defaultValue={selectedType}>
								<SelectTrigger>
									<SelectValue placeholder="Selecciona tipo" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="percentage">Porcentaje (%)</SelectItem>
									<SelectItem value="fixed">Monto Fijo (S/)</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						{/* Valor */}
						<div className="flex flex-col gap-2">
							<Label htmlFor="value">{selectedType === 'percentage' ? 'Porcentaje %' : 'Monto S/'}</Label>
							<Input min={0} id="value" type="number" step="0.01" {...register('value', { valueAsNumber: true })} />
							{errors.value && <span className="text-xs text-destructive">{errors.value.message}</span>}
						</div>

						{/* Fecha Expiración */}
						<InkariDatePicker
							label="Fecha de Expiración"
							value={watch('expirationDate')}
							onChange={(date) => setValue('expirationDate', date, { shouldValidate: true })}
							error={errors.expirationDate?.message}
						/>
					</div>

					<div className="grid grid-cols-3 gap-4">
						{/* Límite de Uso */}
						<div className="flex flex-col gap-2">
							<Label htmlFor="usageLimit">Límite Usos</Label>
							<Input id="usageLimit" min={0} type="number" {...register('usageLimit', { valueAsNumber: true })} />
						</div>

						{/* Min Compra */}
						<div className="flex flex-col gap-2">
							<Label htmlFor="minPurchaseAmount">Compra Mín.</Label>
							<Input
								id="minPurchaseAmount"
								type="number"
								min={0}
								step="0.01"
								{...register('minPurchaseAmount', { valueAsNumber: true })}
							/>
						</div>

						{/* Max Descuento (Solo si es porcentaje) */}
						<div className="flex flex-col gap-2">
							<Label htmlFor="maxDiscountAmount">Desc. Máx.</Label>
							<Input
								id="maxDiscountAmount"
								type="number"
								min={0}
								step="0.01"
								disabled={selectedType === 'fixed'}
								{...register('maxDiscountAmount', { valueAsNumber: true })}
							/>
						</div>
					</div>

					<DialogFooter className="mt-6">
						<Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
							Cancelar
						</Button>
						<Button type="submit" className="bg-primary hover:bg-primary/90" disabled={isSubmitting}>
							{isSubmitting ? 'Guardando...' : 'Guardar Cupón'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};
