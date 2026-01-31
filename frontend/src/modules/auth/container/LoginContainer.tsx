'use client';

import Link from 'next/link';
import LoginForm from '../components/LoginForm';
import { GoogleOAuthProvider } from '@react-oauth/google';
import GoogleLoginBtn from '../components/GoogleLoginBtn';
import { motion } from 'framer-motion';

export default function LoginContainer() {
	const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

	if (!clientId) return null;

	return (
		<GoogleOAuthProvider clientId={clientId}>
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
				className="w-full max-w-md mx-auto p-8 bg-card/80 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl shadow-primary/10"
			>
				<div className="text-center mb-8">
					<h1 className="font-bold text-4xl text-primary tracking-tight mb-2">Bienvenido</h1>
					<p className="text-muted-foreground">Ingresa tus credenciales para acceder a tu cuenta.</p>
				</div>

				<LoginForm />

				<div className="relative my-8">
					<div className="absolute inset-0 flex items-center">
						<span className="w-full border-t border-border" />
					</div>
					<div className="relative flex justify-center text-xs uppercase">
						<span className="bg-card px-4 text-muted-foreground font-medium">O continuar con</span>
					</div>
				</div>

				<div className="flex flex-col gap-4">
					<GoogleLoginBtn />

					<p className="text-center text-sm text-muted-foreground mt-4">
						<Link className="text-sm text-muted-foreground hover:text-primary transition-colors" href="/auth/register">
							¿No tienes cuenta?{' '}
							<span className="text-secondary font-bold underline-offset-4 hover:underline">Regístrate gratis</span>
						</Link>
					</p>
					<p className="text-center text-sm">
						<Link
							href="/auth/forgot-password"
							className="text-sm text-muted-foreground hover:text-primary transition-colors font-medium"
						>
							¿Olvidaste tu contraseña?
						</Link>
					</p>
				</div>
			</motion.div>
		</GoogleOAuthProvider>
	);
}
