'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Mail, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ForgotPasswordSchema } from '../../schemas';

export default function RequestResetStep({ onNext, isLoading }: { onNext: (email: string) => void; isLoading: boolean }) {
	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(ForgotPasswordSchema),
	});

	return (
		<motion.div
			key="step1"
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -20 }}
			className="text-center"
		>
			<h1 className="text-4xl font-black text-primary mb-4 tracking-tight">¿Se enfrió el acceso?</h1>
			<p className="text-muted-foreground mb-8 font-medium">Ingresa tu correo para recalentar tu cuenta Inkari.</p>

			<form onSubmit={handleSubmit((data) => onNext(data.email))} className="space-y-4">
				<div className="relative group">
					<Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground group-focus-within:text-secondary transition-colors" />
					<Input
						{...register('email')}
						type="email"
						placeholder="tu@correo.com"
						className={`h-14 pl-12 rounded-2xl border-2 transition-all ${errors.email ? 'border-destructive' : 'border-border'}`}
					/>
				</div>
				{errors.email && <p className="text-destructive text-xs text-left ml-2">{errors.email.message as string}</p>}

				<Button
					disabled={isLoading}
					className="w-full h-14 rounded-2xl text-lg font-bold bg-primary hover:bg-irish shadow-lg shadow-primary/20"
				>
					{isLoading ? <Loader2 className="animate-spin" /> : 'Enviar instrucciones'}
				</Button>
			</form>
		</motion.div>
	);
}
