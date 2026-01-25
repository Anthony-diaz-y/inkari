'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Coffee, ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
	return (
		<div className="min-h-[80vh] flex items-center justify-center px-4 font-poppins">
			<div className="max-w-md w-full text-center space-y-8">
				<div className="relative flex justify-center">
					<motion.div
						initial={{ opacity: 0, scale: 0.5 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ duration: 0.5 }}
						className="bg-[#F2EDE3] p-10 rounded-full relative z-10"
					>
						<Coffee size={80} className="text-[#5B3C29] opacity-20" />
						<motion.div
							animate={{
								y: [0, -10, 0],
								opacity: [0.3, 0.6, 0.3],
							}}
							transition={{ repeat: Infinity, duration: 2 }}
							className="absolute top-2 left-1/2 -translate-x-1/2 text-4xl font-black text-[#5B3C29] italic"
						>
							404
						</motion.div>
					</motion.div>

					{/* Círculos de fondo */}
					<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-reno/5 rounded-full blur-3xl -z-0" />
				</div>

				{/* Texto de Error */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.2 }}
					className="space-y-3"
				>
					<h1 className="text-3xl font-black text-[#342419] italic tracking-tighter">¡Ups! Se nos enfrió el café</h1>
					<p className="text-[#857162] text-sm leading-relaxed max-w-[300px] mx-auto font-medium">
						La página que estás buscando no existe o fue movida a otra sucursal.
					</p>
				</motion.div>

				{/* Acciones */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.4 }}
					className="flex flex-col sm:flex-row gap-3 justify-center pt-4"
				>
					<Button
						variant="outline"
						onClick={() => window.history.back()}
						className="border-spanish text-irish font-bold rounded-2xl py-6 px-8 cursor-pointer"
					>
						<ArrowLeft className="mr-2 h-4 w-4" /> Volver atrás
					</Button>

					<Link href="/">
						<Button className="w-full bg-[#5B3C29] hover:bg-[#342419] text-white font-black uppercase tracking-widest text-[10px] rounded-2xl py-6 px-8 shadow-lg shadow-[#5B3C29]/20 cursor-pointer">
							<Home className="mr-2 h-4 w-4" /> Ir al inicio
						</Button>
					</Link>
				</motion.div>

				{/* Footer */}
				<p className="text-[10px] text-beaver/50 uppercase font-black tracking-widest pt-8">Café Inkari</p>
			</div>
		</div>
	);
}
