'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import VerificationInput from 'react-verification-input';
import { confirmAccount } from '../actions/confirm-account-action';
import { Loader2, MailCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { resendToken } from '../actions/resend-token-action';
import ResendTokenModal from './ResendTokenModal';

export default function ConfirmAccountForm() {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [showModal, setShowModal] = useState(false);

	const handleComplete = (value: string) => {
		startTransition(async () => {
			const result = await confirmAccount(value, { errors: [], success: '' });
			if (result.errors?.length > 0) {
				toast.error(result.errors[0]);
				return;
			}
			if (result.success) {
				toast.success('¡Cuenta activada! Ya puedes disfrutar del mejor café.');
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

			<VerificationInput
				onComplete={handleComplete}
				length={6}
				validChars="0-9"
				autoFocus
				placeholder=""
				classNames={{
					container: 'flex gap-2 sm:gap-3 h-14 sm:h-16 w-full max-w-md',
					character:
						'flex items-center justify-center text-2xl font-bold rounded-xl border-2 border-border bg-white text-primary transition-all duration-300 shadow-sm',
					characterInactive: 'bg-muted/20 opacity-50',
					characterSelected: 'border-secondary ring-4 ring-secondary/10 scale-110 shadow-lg',
					characterFilled: 'border-primary/40 bg-primary/5',
				}}
			/>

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
