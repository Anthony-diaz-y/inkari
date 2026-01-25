'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, RefreshCcw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
	useEffect(() => {
		console.error('Error capturado en Inkari:', error);
	}, [error]);

	return (
		<div className="min-h-[80vh] flex items-center justify-center px-4 font-poppins">
			<motion.div
				initial={{ opacity: 0, scale: 0.9 }}
				animate={{ opacity: 1, scale: 1 }}
				className="max-w-md w-full text-center space-y-8 p-10 bg-white rounded-[3rem] border border-spanish shadow-2xl shadow-spanish/20"
			>
				<div className="relative flex justify-center">
					<div className="bg-red-50 p-6 rounded-3xl relative z-10">
						<AlertCircle size={48} className="text-red-500 animate-pulse" />
					</div>
					<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-red-100/50 rounded-full blur-2xl" />
				</div>

				{/* Mensaje de Error */}
				<div className="space-y-3">
					<h2 className="text-2xl font-black text-[#342419] italic tracking-tighter">Algo se derramó en el sistema</h2>
					<p className="text-[#857162] text-sm leading-relaxed font-medium">
						Tuvimos un problema técnico inesperado. No te preocupes, tus datos y pedidos están seguros.
					</p>
					{process.env.NODE_ENV === 'development' && (
						<div className="mt-4 p-3 bg-red-50 rounded-lg text-left overflow-auto max-h-32">
							<code className="text-[10px] text-red-600 font-mono">{error.message}</code>
						</div>
					)}
				</div>

				{/* Acciones de Recuperación */}
				<div className="flex flex-col gap-3 pt-4">
					<Button
						onClick={() => reset()}
						className="w-full bg-irish hover:bg-irish/90 text-white font-black uppercase tracking-widest text-[10px] py-7 rounded-2xl shadow-lg shadow-irish/20 transition-all active:scale-95 cursor-pointer"
					>
						<RefreshCcw className="mr-2 h-4 w-4" /> Reintentar proceso
					</Button>

					<Link href="/">
						<Button variant="ghost" className="w-full text-beaver font-bold cursor-pointer rounded-2xl py-6">
							<Home className="mr-2 h-4 w-4" /> Volver al inicio
						</Button>
					</Link>
				</div>

				<p className="text-[9px] text-beaver/40 uppercase font-black tracking-[0.3em]">
					Error ID: {error.digest || 'Inkari-Internal-500'}
				</p>
			</motion.div>
		</div>
	);
}
