'use client';

import { motion } from 'framer-motion';

export const InkariLoading = () => {
	return (
		<div className="flex flex-col items-center justify-center p-10 bg-transparent">
			<div className="relative w-24 h-24">
				{/* --- VAPOR ANIMADO --- */}
				<div className="absolute -top-8 left-1/2 -translate-x-1/2 flex gap-2">
					{[0, 1, 2].map((i) => (
						<motion.div
							key={i}
							initial={{ opacity: 0, y: 10, scale: 0.8 }}
							animate={{
								opacity: [0, 0.5, 0],
								y: [-10, -30],
								x: [0, i % 2 === 0 ? 5 : -5, 0],
								scale: [0.8, 1.2, 1.5],
							}}
							transition={{
								duration: 2,
								repeat: Infinity,
								delay: i * 0.6,
								ease: 'easeInOut',
							}}
							className="w-1.5 h-8 bg-beaver/20 rounded-full blur-[2px]"
						/>
					))}
				</div>

				{/* --- CHORRO DE CAFÉ (SIRVIENDO) --- */}
				<motion.div
					initial={{ height: 0, opacity: 0 }}
					animate={{ height: [0, 60, 60, 0], opacity: [0, 1, 1, 0] }}
					transition={{
						duration: 3,
						repeat: Infinity,
						times: [0, 0.2, 0.8, 1],
					}}
					className="absolute -top-12 left-1/2 -translate-x-1/2 w-2 bg-reno rounded-full z-0"
				/>

				{/* --- TAZA --- */}
				<div className="absolute inset-0 z-10">
					{/* Cuerpo de la Taza */}
					<div className="relative w-20 h-16 bg-white border-4 border-irish rounded-b-[2rem] mx-auto overflow-hidden">
						{/* LÍQUIDO (CAFÉ) SUBIENDO */}
						<motion.div
							initial={{ y: 60 }}
							animate={{ y: [60, 10, 10, 60] }}
							transition={{
								duration: 3,
								repeat: Infinity,
								times: [0, 0.5, 0.8, 1],
								ease: 'easeInOut',
							}}
							className="absolute inset-0 bg-reno/90"
						>
							{/* Ondas del café */}
							<motion.div
								animate={{ x: [-5, 5, -5] }}
								transition={{ repeat: Infinity, duration: 2 }}
								className="absolute -top-2 left-0 w-[150%] h-4 bg-reno"
								style={{ borderRadius: '40%' }}
							/>
						</motion.div>
					</div>

					{/* Asa de la Taza */}
					<div className="absolute top-3 -right-1 w-6 h-8 border-4 border-irish rounded-r-full" />

					{/* Plato de la Taza */}
					<div className="w-24 h-2 bg-irish rounded-full mt-1 mx-auto" />
				</div>
			</div>

			{/* Texto de Carga */}
			<motion.div
				animate={{ opacity: [0.4, 1, 0.4] }}
				transition={{ duration: 2, repeat: Infinity }}
				className="mt-8 text-center"
			>
				<p className="text-irish font-black italic tracking-tighter text-lg uppercase">Preparando tu experiencia...</p>
				<p className="text-beaver text-[10px] font-bold tracking-[0.3em] uppercase mt-1">Café Inkari</p>
			</motion.div>
		</div>
	);
};
