'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, MailCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { sileo } from 'sileo';
import { confirmAccount } from '../actions/confirm-account-action';
import ResendTokenModal from './ResendTokenModal';
import VerifyTokenInput from './ui/VerifyTokenInput';

export default function ConfirmAccountForm() {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [showModal, setShowModal] = useState(false);

	const handleComplete = (value: string) => {
		startTransition(async () => {
			const result = await confirmAccount(value, { errors: [], success: '' });
			if (result.errors?.length > 0) {
				sileo.error({ title: 'Error', description: result.errors.join(', '), icon: <MailCheck /> });
				return;
			}
			if (result.success) {
				sileo.success({
					title: 'Cuenta confirmada',
					description: 'Tu cuenta ha sido confirmada exitosamente. Ahora puedes iniciar sesión.',
					icon: <MailCheck />,
				});
				router.push('/auth/login');
			}
		});
	};

	return (
		<div className="flex flex-col items-center gap-8">
			{/* Icono animado sutil */}
			<div className="p-4 bg-secondary/10 rounded-full border border-secondary/20 shadow-inner">
				<MailCheck className="size-8 text-secondary" />
			</div>

			<VerifyTokenInput onComplete={handleComplete} />

			<div className="flex flex-col items-center gap-6 min-h-[40px]">
				<AnimatePresence mode="wait">
					{isPending ? (
						<motion.div
							key="loader"
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -10 }}
							className="flex items-center gap-2 text-primary font-semibold"
						>
							<Loader2 className="animate-spin size-5" />
							Verificando aroma...
						</motion.div>
					) : (
						<motion.button
							key="resend-button"
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -10 }}
							type="button"
							onClick={() => setShowModal(true)}
							className="text-sm font-bold text-secondary hover:text-primary transition-all hover:scale-105 active:scale-95 underline underline-offset-8 cursor-pointer"
						>
							¿No recibiste el código? Reenviar
						</motion.button>
					)}
				</AnimatePresence>
			</div>
			{/* MODAL */}
			<ResendTokenModal open={showModal} onOpenChange={setShowModal} />
		</div>
	);
}
