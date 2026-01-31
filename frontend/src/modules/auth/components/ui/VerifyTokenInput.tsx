'use client';
import { motion } from 'framer-motion';
import VerificationInput from 'react-verification-input';

interface VerifyTokenInputProps {
	onComplete: (token: string) => void;
	title?: string;
	description?: string;
}

export default function VerifyTokenInput({
	onComplete,
	title = 'Revisa tu taza',
	description = 'Introduce el código de 6 dígitos enviado a tu email.',
}: VerifyTokenInputProps) {
	return (
		<motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center w-full">
			<h1 className="text-4xl font-black text-primary mb-4 tracking-tight">{title}</h1>
			<p className="text-muted-foreground mb-10 font-medium text-center">{description}</p>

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
		</motion.div>
	);
}
