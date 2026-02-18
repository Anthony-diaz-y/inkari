'use client';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2, Mail, X } from 'lucide-react';
import { useState } from 'react';
import { sileo } from 'sileo';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { resendToken } from '../actions/resend-token-action';

interface ResendTokenModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export default function ResendTokenModal({ open, onOpenChange }: ResendTokenModalProps) {
	const [email, setEmail] = useState('');
	const [isLoading, setIsLoading] = useState(false);

	const handleResend = async () => {
		if (!email) return sileo.error({ title: '¡Ups!', description: 'El aroma necesita un destino. El correo es obligatorio.' });

		setIsLoading(true);
		const result = await resendToken(email);
		setIsLoading(false);

		if (result.error) {
			sileo.error({ title: '¡Vaya!', description: result.error, icon: <X /> });
		} else {
			sileo.success({ title: '¡Listo!', description: 'Un nuevo código ha sido enviado a tu correo.', icon: <Mail /> });
			setEmail(''); // Limpiamos el campo
			onOpenChange(false); // Cerramos el modal
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[440px] p-0 overflow-hidden border-none bg-[#f5efe5] rounded-[2rem] shadow-2xl [&>button]:text-white [&>button]:opacity-80 [&>button:hover]:opacity-100">
				{/* Banner con gradiente café sutil */}
				<div className="h-32 bg-primary flex items-center justify-center relative overflow-hidden">
					<motion.div
						initial={{ y: 20, opacity: 0 }}
						animate={{ y: 0, opacity: 1 }}
						className="z-10 bg-white/10 p-5 rounded-full backdrop-blur-md border border-white/20 shadow-xl"
					>
						<Mail className="size-10 text-spanish" />
					</motion.div>

					{/* Luces decorativas */}
					<div className="absolute -top-10 -right-10 size-48 bg-secondary/30 rounded-full blur-3xl animate-pulse" />
					<div className="absolute -bottom-10 -left-10 size-48 bg-irish/50 rounded-full blur-3xl animate-pulse" />
				</div>

				<div className="px-8 pt-8 pb-10">
					<DialogHeader className="space-y-3 mb-8 text-center sm:text-left">
						<DialogTitle className="text-3xl font-black text-primary leading-tight">¿Perdiste el aroma?</DialogTitle>
						<DialogDescription className="text-muted-foreground text-[15px] font-medium leading-relaxed">
							Introduce tu correo y te enviaremos un nuevo código para que no pierdas tu lugar en{' '}
							<span className="text-secondary font-extrabold">Inkari</span>.
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-6">
						<div className="relative group">
							<Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground group-focus-within:text-secondary transition-colors duration-300" />
							<Input
								type="email"
								placeholder="tu@correo.com"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								className="h-14 pl-12 bg-white/50 border-2 border-border/40 focus-visible:ring-secondary/20 focus-visible:border-secondary rounded-2xl transition-all text-base font-medium placeholder:text-muted-foreground/50"
							/>
						</div>

						<div className="flex flex-col gap-3">
							<Button
								onClick={handleResend}
								disabled={isLoading}
								className="w-full h-14 bg-primary hover:bg-irish text-white font-bold text-lg rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-primary/20 cursor-pointer"
							>
								{isLoading ? (
									<Loader2 className="animate-spin" />
								) : (
									<div className="flex items-center justify-center gap-2">
										<span>Enviar nuevo código</span>
										<ArrowRight className="size-5" />
									</div>
								)}
							</Button>

							<Button
								variant="ghost"
								onClick={() => onOpenChange(false)}
								className="w-full h-12 text-muted-foreground hover:text-primary hover:bg-white/50 rounded-xl font-bold transition-colors"
							>
								Tal vez lo encontré, cancelar
							</Button>
						</div>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
