'use client';

import { motion } from 'framer-motion';
import { StoreCard } from '@/modules/store/components/StoreCard';
import { stores } from '../adapters/StoreData';

export const StoreContainer = () => {
	return (
		<div className="bg-background">
			<section className="max-w-7xl mx-auto px-6 py-24">
				{/* Cabecera con Motion */}
				<motion.div
					initial={{ opacity: 0, y: 30 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true }}
					className="text-center mb-20"
				>
					<span className="text-secondary font-bold uppercase tracking-widest text-sm mb-4 block">Nuestras Sedes</span>
					<h2 className="text-5xl md:text-6xl font-black text-primary mb-6 tracking-tight">
						Encuentra tu <span className="text-secondary italic">Momento Inkari</span>
					</h2>
					<div className="h-1.5 w-24 bg-secondary mx-auto mb-8 rounded-full" />
					<p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
						Cada tienda es un santuario del café peruano, diseñada para ofrecerte calidez y el aroma más puro.
					</p>
				</motion.div>

				{/* Grid de Tiendas con Stagger */}
				<div className="grid grid-cols-1 gap-16">
					{stores.map((store, index) => (
						<motion.div
							key={store.id}
							initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
							whileInView={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.8, delay: 0.2 }}
							viewport={{ once: true, margin: '-100px' }}
						>
							<StoreCard {...store} />
						</motion.div>
					))}
				</div>
			</section>
		</div>
	);
};
