'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Coffee, Sparkles } from 'lucide-react';
import { usePopularProducts } from '../hooks/useProducts';
import { ProductCard } from './ProductCard';

export default function PopularProductsSection() {
	const { data: products, isLoading, isError } = usePopularProducts();

	return (
		<section id="menu" className="bg-white py-24 relative overflow-hidden">
			<div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-3xl" />
			<div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl" />

			<div className="container mx-auto px-6 relative z-10">
				{/* Header  */}
				<div className="mb-16 text-center space-y-4">
					<motion.div
						initial={{ opacity: 0, scale: 0.8 }}
						whileInView={{ opacity: 1, scale: 1 }}
						className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs font-bold uppercase tracking-[0.2em]"
					>
						<Sparkles size={14} /> Selecciones Premium
					</motion.div>

					<h2 className="text-5xl md:text-6xl font-black text-foreground font-poppins tracking-tight">
						Popular <span className="text-primary italic">Ahora</span>
					</h2>

					<p className="text-muted-foreground max-w-xl mx-auto text-lg font-medium leading-relaxed">
						Descubre los sabores que están conquistando a nuestra comunidad en{' '}
						<span className="text-secondary font-bold">Inkari</span>.
					</p>
				</div>

				{/* Grid de Productos */}
				<div className="relative p-1">
					{' '}
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
						{isLoading ? (
							// Skeletons
							[1, 2, 3].map((n) => (
								<div key={n} className="bg-card rounded-[2.5rem] p-6 h-[450px] animate-pulse border border-border mb-40">
									<div className="w-full aspect-square bg-muted rounded-[2rem] mb-6" />
									<div className="h-6 bg-muted rounded-full w-2/3 mb-4" />
									<div className="h-4 bg-muted rounded-full w-full mb-8" />
									<div className="flex justify-between items-center">
										<div className="h-10 bg-muted rounded-full w-24" />
										<div className="h-14 w-14 bg-muted rounded-2xl" />
									</div>
								</div>
							))
						) : isError ? (
							<div className="col-span-full py-20 text-center space-y-4">
								<Coffee size={48} className="mx-auto text-muted-foreground opacity-20" />
								<p className="text-muted-foreground font-poppins">No pudimos despertar a los granos. Inténtalo de nuevo.</p>
							</div>
						) : (
							products
								?.slice(0, 6)
								.map((product: any, index: number) => <ProductCard key={product.id} product={product} index={index} />)
						)}
					</div>
				</div>

				<motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className="mt-20 text-center">
					<button className="group relative inline-flex items-center gap-3 text-lg font-bold text-primary transition-all">
						<span>Explorar menú completo</span>
						<div className="p-2 bg-primary text-white rounded-full group-hover:translate-x-2 transition-transform shadow-lg">
							<ArrowRight size={20} />
						</div>
					</button>
				</motion.div>
			</div>
		</section>
	);
}
