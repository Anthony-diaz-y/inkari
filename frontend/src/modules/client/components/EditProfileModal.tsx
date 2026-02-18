'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CloudAlert, Loader2, Save, Star, UserCheck, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { sileo } from 'sileo';
import { useProfile } from '../hooks/useProfile';
import { UpdateProfileInput, updateProfileSchema } from '../schema/profile.schema';
import { UserProfile } from '../types/client-profile.types';
import { formatPhone } from '../utils';
import { useEffect } from 'react';

interface Props {
	isOpen: boolean;
	onClose: () => void;
	initialData: UserProfile;
}

export function EditProfileModal({ isOpen, onClose, initialData }: Props) {
	const { updateMutation } = useProfile();
	const firstName = initialData.name.split(' ')[0] || 'Inkari Lover';
	const isProfileIncomplete = !initialData.dni || !initialData.phone || !initialData.address;

	const {
		register,
		handleSubmit,
		setValue,
		reset,
		formState: { errors, isValid },
	} = useForm<UpdateProfileInput>({
		resolver: zodResolver(updateProfileSchema),
		defaultValues: {
			dni: initialData.dni ?? '',
			phone: initialData.phone ? formatPhone(initialData.phone) : '',
			address: initialData.address ?? '',
		},
	});

	useEffect(() => {
		if (isOpen) {
			reset({
				dni: initialData.dni ?? '',
				phone: initialData.phone ? formatPhone(initialData.phone) : '',
				address: initialData.address ?? '',
			});
		}
	}, [isOpen, initialData, reset]);

	const onSubmit = async (data: UpdateProfileInput) => {
		try {
			await updateMutation.mutateAsync(data);

			sileo.success({
				title: '¡Perfil actualizado!',
				description: 'Tus datos de contacto han sido actualizados exitosamente.',
				icon: <UserCheck className="text-emerald-500" />,
			});
			onClose();
		} catch (error: any) {
			sileo.error({
				title: 'Error al actualizar',
				description: error.message || 'No se pudo actualizar tu perfil. Intenta nuevamente.',
				icon: <CloudAlert />,
			});
		}
	};

	const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const formattedValue = formatPhone(e.target.value);
		setValue('phone', formattedValue);
	};

	const handleNumberOnly = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Tab') {
			e.preventDefault();
		}
	};

	return (
		<AnimatePresence>
			{isOpen && (
				<>
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={onClose}
						className="fixed inset-0 bg-irish/40 h-full backdrop-blur-sm z-[100]"
					/>

					<motion.div
						initial={{ opacity: 0, scale: 0.9, y: 20 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.9, y: 20 }}
						className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg z-[101] px-4"
					>
						<div className="bg-white rounded-[2.5rem] border border-spanish shadow-2xl overflow-hidden">
							<div className="bg-irish p-6 flex justify-between items-center text-white">
								<div>
									<h2 className="font-black italic text-xl tracking-tighter text-white">Editar Perfil</h2>
									<p className="text-[10px] text-spanish/70 uppercase font-bold tracking-widest mt-1">
										Actualiza tus datos de contacto
									</p>
								</div>
								<button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
									<X className="w-5 h-5 text-white" />
								</button>
							</div>

							{isProfileIncomplete && (
								<motion.div
									initial={{ height: 0, opacity: 0 }}
									animate={{ height: 'auto', opacity: 1 }}
									className="bg-reno/10 border-b border-reno/20 px-8 py-3 flex items-center gap-3"
								>
									<div className="bg-reno p-1.5 rounded-lg">
										<Star className="w-3 h-3 text-white fill-white" />
									</div>
									<p className="text-[10px] font-medium text-irish leading-tight">
										<span className="font-black italic">¡Mejora tu experiencia!</span> Completa tu DNI, teléfono o direecion para
										pedidos más rápidos y mayor seguridad.
									</p>
								</motion.div>
							)}

							<form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
									{/* Campo DNI */}
									<div className="space-y-1.5">
										<label className="text-[10px] font-black text-beaver uppercase ml-2 tracking-widest">DNI / Documento</label>
										<input
											{...register('dni')}
											placeholder="88888888"
											onKeyDown={handleNumberOnly}
											className={`w-full p-4 rounded-2xl border bg-background outline-none transition-all text-sm font-bold text-irish shadow-inner ${
												errors.dni ? 'border-destructive ring-1 ring-destructive' : 'border-spanish focus:ring-2 focus:ring-reno'
											}`}
										/>
										{errors.dni && (
											<p className="text-[9px] text-destructive font-bold flex items-center gap-1 ml-2 italic">
												<AlertCircle size={10} /> {errors.dni.message}
											</p>
										)}
									</div>

									{/* Campo Teléfono */}
									<div className="space-y-1.5">
										<label className="text-[10px] font-black text-beaver uppercase ml-2 tracking-widest">Teléfono</label>
										<input
											{...register('phone')}
											onChange={handlePhoneChange}
											onKeyDown={handleNumberOnly}
											placeholder="999 999 999"
											className={`w-full p-4 rounded-2xl border bg-background outline-none transition-all text-sm font-bold text-irish shadow-inner ${
												errors.phone
													? 'border-destructive ring-1 ring-destructive'
													: 'border-spanish focus:ring-2 focus:ring-reno'
											}`}
										/>
										{errors.phone && (
											<p className="text-[9px] text-destructive font-bold flex items-center gap-1 ml-2 italic">
												<AlertCircle size={10} /> {errors.phone.message}
											</p>
										)}
									</div>
								</div>

								{/* Campo Dirección */}
								<div className="space-y-1.5">
									<label className="text-[10px] font-black text-beaver uppercase ml-2 tracking-widest">
										Dirección de Entrega
									</label>
									<textarea
										{...register('address')}
										placeholder="Av. Las Camelias 123, Miraflores..."
										rows={3}
										className={`w-full p-4 rounded-2xl border bg-background outline-none transition-all text-sm font-bold text-irish shadow-inner resize-none ${
											errors.address
												? 'border-destructive ring-1 ring-destructive'
												: 'border-spanish focus:ring-2 focus:ring-reno'
										}`}
									/>
									{errors.address && (
										<p className="text-[9px] text-destructive font-bold flex items-center gap-1 ml-2 italic">
											<AlertCircle size={10} /> {errors.address.message}
										</p>
									)}
								</div>

								<div className="flex gap-3 pt-4">
									<button
										type="button"
										onClick={onClose}
										className="flex-1 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest text-beaver hover:bg-muted transition-colors cursor-pointer"
									>
										Cancelar
									</button>
									<button
										type="submit"
										disabled={updateMutation.isPending || !isValid}
										className={`flex-[2] bg-irish text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-irish/20 hover:bg-irish/90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2  ${!isValid ? 'cursor-not-allowed' : 'cursor-pointer'}`}
									>
										{updateMutation.isPending ? (
											<Loader2 className="w-4 h-4 animate-spin" />
										) : (
											<>
												<Save className="w-4 h-4" />
												Guardar Cambios
											</>
										)}
									</button>
								</div>
							</form>
						</div>
					</motion.div>
				</>
			)}
		</AnimatePresence>
	);
}
