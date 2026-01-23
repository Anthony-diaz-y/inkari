'use client';

import ConfirmAccountForm from '../components/ConfirmAccountForm';
import { motion } from 'framer-motion';

// Definimos las variantes para la animación escalonada
const containerVariants = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: {
			staggerChildren: 0.05, // Retraso entre cada elemento hijo
		},
	},
};

const itemVariants = {
	hidden: { opacity: 0, y: 20 },
	visible: { y: 0, opacity: 1 },
};

export default function ConfirmAccountContainer() {
	return (
		<motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full flex flex-col items-center">
			<motion.div variants={itemVariants} className="text-center mb-8">
				<h1 className="font-bold text-4xl text-primary tracking-tight">Casi listo...</h1>
			</motion.div>

			<motion.div variants={itemVariants} className="text-center mb-10">
				<p className="text-muted-foreground font-medium max-w-sm mx-auto">
					Hemos enviado un código de <span className="text-secondary font-bold">6 dígitos</span> a tu correo. Introdúcelo para
					activar tu aroma <span className="text-primary font-bold">Inkari</span>.
				</p>
			</motion.div>

			<motion.div variants={itemVariants} className="w-full">
				<ConfirmAccountForm />
			</motion.div>
		</motion.div>
	);
}
