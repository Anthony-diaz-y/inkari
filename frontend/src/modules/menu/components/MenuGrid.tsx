'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Category, ProductDetail } from '../types/menu';
import ProductCard from './ProductCard';

const slugify = (text: string) =>
	text
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^\w\s-]/g, '')
		.replace(/\s+/g, '-')
		.trim();

interface MenuGridProps {
	productsByCategory: Array<{ category: Category; products: ProductDetail[] }>;
}

export default function MenuGrid({ productsByCategory }: MenuGridProps) {
	const hasProducts = productsByCategory.some((g) => g.products.length > 0);

	return (
		<div className="space-y-14">
			{/* Header editorial */}
			<motion.div
				initial={{ opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
				className="relative"
			>
				<p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[var(--color-beaver)] mb-2">Inkari Coffee</p>
				<h1 className="text-4xl sm:text-5xl font-bold text-foreground leading-none tracking-tight">
					Nuestro
					<span className="block text-[var(--color-reno)]">Menú</span>
				</h1>
				{/* Línea decorativa */}
				<div className="mt-5 flex items-center gap-3">
					<div className="w-10 h-0.5 bg-[var(--color-reno)]" />
					<p className="text-sm text-muted-foreground">Especialidad peruana, cada taza es única</p>
				</div>
			</motion.div>

			{/* Categorías */}
			<div className="space-y-16">
				{productsByCategory.map(({ category, products }, sectionIndex) => {
					if (products.length === 0) return null;

					return (
						<motion.section
							key={category.id}
							initial={{ opacity: 0, y: 24 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.4, delay: sectionIndex * 0.08 }}
							className="scroll-mt-32"
						>
							{/* Cabecera de categoría */}
							<div className="flex items-center gap-4 mb-8">
								<div>
									<p className="text-[10px] uppercase tracking-[0.25em] text-[var(--color-beaver)] font-semibold mb-0.5">
										Categoría
									</p>
									<h2 className="text-xl font-bold text-foreground">{category.name}</h2>
								</div>
								<div className="flex-1 h-px bg-gradient-to-r from-[var(--color-spanish)]/60 to-transparent" />
								<span className="text-xs text-muted-foreground font-medium tabular-nums">
									{products.length} {products.length === 1 ? 'producto' : 'productos'}
								</span>
							</div>

							{/* Grid */}
							<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
								{products.map((product, i) => (
									<motion.div
										key={product.id}
										initial={{ opacity: 0, y: 16 }}
										animate={{ opacity: 1, y: 0 }}
										transition={{ duration: 0.35, delay: sectionIndex * 0.08 + i * 0.06 }}
									>
										<Link href={`/ecommerce/menu/product/${slugify(product.name)}`} className="block h-full">
											<ProductCard product={product} />
										</Link>
									</motion.div>
								))}
							</div>
						</motion.section>
					);
				})}
			</div>

			{/* Empty state */}
			{!hasProducts && (
				<motion.div
					initial={{ opacity: 0, scale: 0.96 }}
					animate={{ opacity: 1, scale: 1 }}
					className="flex flex-col items-center justify-center py-24 text-center"
				>
					<div className="w-16 h-16 rounded-2xl bg-[var(--color-spanish)]/30 flex items-center justify-center text-2xl mb-4">
						☕
					</div>
					<p className="text-foreground font-semibold">No hay productos disponibles</p>
					<p className="text-muted-foreground text-sm mt-1">Intenta con otra categoría</p>
				</motion.div>
			)}
		</div>
	);
}
