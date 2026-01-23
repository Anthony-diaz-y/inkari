'use client';
import Link from 'next/link';
import RegisterForm from '../components/RegisterForm';
import { motion } from 'framer-motion';

export default function RegisterContainer() {
	return (
		<motion.div
			initial={{ opacity: 0, x: 20 }}
			animate={{ opacity: 1, x: 0 }}
			className="bg-card/40 backdrop-blur-md p-8 rounded-2xl border border-border/50 shadow-xl"
		>
			<div className="text-center mb-8">
				<h1 className="font-black text-3xl text-primary tracking-tight">Crea tu cuenta</h1>
				<p className="text-muted-foreground mt-2">Disfruta de beneficios exclusivos en cada taza.</p>
			</div>

			<RegisterForm />

			<footer className="mt-8 pt-6 border-t border-border/50 text-center">
				<Link className="text-sm text-muted-foreground hover:text-primary transition-colors" href="/auth/login">
					¿Ya eres parte de Inkari?{' '}
					<span className="text-secondary font-bold underline-offset-4 hover:underline">Inicia Sesión</span>
				</Link>
			</footer>
		</motion.div>
	);
}
