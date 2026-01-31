'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import VerificationInput from 'react-verification-input';
import ResendTokenModal from '../ResendTokenModal';

interface VerifyTokenStepProps {
	onComplete: (token: string) => void;
}

export default function VerifyTokenStep({ onComplete }: VerifyTokenStepProps) {
	const [showModal, setShowModal] = useState(false);

	return (
		<motion.div
			key="step2"
			initial={{ opacity: 0, x: 20 }}
			animate={{ opacity: 1, x: 0 }}
			exit={{ opacity: 0, x: -20 }}
			className="flex flex-col items-center gap-8"
		>
			<div className="text-center">
				<h1 className="text-4xl font-black text-primary mb-4 tracking-tight">Revisa tu taza</h1>
				<p className="text-muted-foreground mb-10 font-medium">Introduce el código de 6 dígitos enviado a tu email.</p>
			</div>

			<VerificationInput
				onComplete={onComplete}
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

			<button
				type="button"
				onClick={() => setShowModal(true)}
				className="text-sm font-bold text-secondary hover:text-primary transition-all hover:scale-105 active:scale-95 underline underline-offset-8 cursor-pointer mt-4"
			>
				¿No recibiste el código? Reenviar
			</button>

			<ResendTokenModal open={showModal} onOpenChange={setShowModal} />
		</motion.div>
	);
}
