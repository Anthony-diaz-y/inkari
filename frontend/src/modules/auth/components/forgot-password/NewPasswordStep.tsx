'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Lock, Loader2, Sparkles, EyeOff, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResetPasswordSchema } from '../../schemas';
import { useState } from 'react';

export default function NewPasswordStep({ onSubmit, isLoading }: { onSubmit: (password: string) => void; isLoading: boolean }) {
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(ResetPasswordSchema),
	});

	return (
		<motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
			<div className="text-center">
				<div className="inline-flex p-3 bg-secondary/10 rounded-full mb-4">
					<Sparkles className="size-6 text-secondary" />
				</div>
				<h2 className="text-3xl font-black text-primary tracking-tight">Nuevo Aroma</h2>
				<p className="text-muted-foreground font-medium">Define tu nueva contraseña de seguridad.</p>
			</div>

			<form onSubmit={handleSubmit((data) => onSubmit(data.password))} className="space-y-5">
				<div className="space-y-2">
					<div className="relative">
						<Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
						<Input
							{...register('password')}
							type={showPassword ? 'text' : 'password'}
							placeholder="Nueva contraseña"
							className="h-14 pl-12 rounded-2xl border-2 border-border"
						/>
						<button
							type="button"
							onClick={() => setShowPassword(!showPassword)}
							className="absolute right-5 top-5 text-muted-foreground hover:text-primary transition-colors"
						>
							{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
						</button>
					</div>
					{errors.password && <p className="text-destructive text-xs ml-2">{errors.password.message as string}</p>}
				</div>

				<div className="space-y-2">
					<div className="relative">
						<Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
						<Input
							{...register('password_confirmation')}
							type={showConfirmPassword ? 'text' : 'password'}
							placeholder="Confirmar contraseña"
							className="h-14 pl-12 rounded-2xl border-2 border-border"
						/>
						<button
							type="button"
							onClick={() => setShowConfirmPassword(!showConfirmPassword)}
							className="absolute right-5 top-5 text-muted-foreground hover:text-primary transition-colors"
						>
							{showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
						</button>
					</div>
					{errors.password_confirmation && (
						<p className="text-destructive text-xs ml-2">{errors.password_confirmation.message as string}</p>
					)}
				</div>

				<Button
					disabled={isLoading}
					className="w-full h-14 bg-primary hover:bg-irish text-white font-bold text-lg rounded-2xl hover:scale-[1.02] shadow-xl shadow-secondary/20 cursor-pointer"
				>
					{isLoading ? <Loader2 className="animate-spin" /> : 'Actualizar Contraseña'}
				</Button>
			</form>
		</motion.div>
	);
}
