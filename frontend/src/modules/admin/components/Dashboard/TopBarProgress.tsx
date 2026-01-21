'use client';

import { motion } from 'framer-motion';

export const TopBarProgress = () => {
	return (
		<div className="fixed top-0 left-0 right-0 z-[9999] h-1 bg-transparent overflow-hidden">
			<div className="absolute inset-0 bg-[#B76B39]/10" />

			{/* Barra de progreso animada */}
			<motion.div
				initial={{ x: '-100%' }}
				animate={{
					x: ['-100%', '0%', '100%'],
				}}
				transition={{
					duration: 1.5,
					repeat: Infinity,
					ease: 'easeInOut',
				}}
				className="h-full bg-gradient-to-r from-transparent via-[#B76B39] to-transparent w-full"
				style={{
					boxShadow: '0 0 8px #B76B39, 0 0 12px #B76B39',
				}}
			/>
		</div>
	);
};
