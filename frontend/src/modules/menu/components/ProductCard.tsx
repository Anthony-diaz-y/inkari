'use client';

import Image from 'next/image';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { ProductDetail } from '../types/menu';
import { useQueryClient } from '@tanstack/react-query';
import { menuService } from '../services/menuService';

interface ProductCardProps {
	product: ProductDetail;
}

const formatPrice = (price: number | string) => {
	const n = typeof price === 'string' ? parseFloat(price) : price;
	return `S/ ${n.toFixed(2)}`;
};

export default function ProductCard({ product }: ProductCardProps) {
	const queryClient = useQueryClient();
	const isOutOfStock = product.stock === 0;
	const isLowStock = product.stock > 0 && product.stock < 10;

	// Tilt 3D
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [4, -4]), { stiffness: 300, damping: 30 });
	const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-4, 4]), { stiffness: 300, damping: 30 });
	const scale = useSpring(1, { stiffness: 300, damping: 25 });

	const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
		const rect = e.currentTarget.getBoundingClientRect();
		x.set((e.clientX - rect.left) / rect.width - 0.5);
		y.set((e.clientY - rect.top) / rect.height - 0.5);
	};

	const handleMouseEnter = () => {
		scale.set(1.02);
		// Prefetch por slug — usa la misma queryKey que usará el detalle
		if (product.slug) {
			queryClient.prefetchQuery({
				queryKey: ['menu', 'product', 'slug', product.slug],
				queryFn: () => menuService.getProductBySlugClient(product.slug),
				staleTime: 1000 * 60 * 5,
			});
		}
	};

	const handleMouseLeave = () => {
		x.set(0);
		y.set(0);
		scale.set(1);
	};

	return (
		<motion.div
			onMouseMove={handleMouseMove}
			onMouseEnter={handleMouseEnter}
			onMouseLeave={handleMouseLeave}
			style={{ rotateX, rotateY, scale, transformPerspective: 800 }}
			className={`group relative bg-card rounded-2xl overflow-hidden border border-border cursor-pointer h-full flex flex-col will-change-transform ${
				isOutOfStock ? 'opacity-70' : ''
			}`}
		>
			{/* Brillo de superficie */}
			<motion.div
				style={{
					background: useTransform(
						[x, y],
						([lx, ly]: number[]) =>
							`radial-gradient(circle at ${(lx + 0.5) * 100}% ${(ly + 0.5) * 100}%, rgba(255,255,255,0.12) 0%, transparent 65%)`,
					),
				}}
				className="absolute inset-0 z-10 pointer-events-none rounded-2xl"
			/>

			{/* Sombra animada */}
			<motion.div
				className="absolute -inset-px rounded-2xl pointer-events-none"
				initial={{ boxShadow: '0 2px 8px 0 rgba(94,62,43,0.06)' }}
				whileHover={{ boxShadow: '0 20px 40px -8px rgba(94,62,43,0.18), 0 0 0 1px rgba(183,107,57,0.15)' }}
				transition={{ duration: 0.3 }}
			/>

			{/* Imagen */}
			<div className="relative aspect-[4/3] bg-[var(--color-spanish)]/20 overflow-hidden flex-shrink-0">
				<motion.div
					className="relative w-full h-full"
					whileHover={{ scale: 1.07 }}
					transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
				>
					<Image
						src={product.image || '/placeholder-product.jpg'}
						alt={product.name}
						fill
						sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
						className={`object-cover ${isOutOfStock ? 'grayscale' : ''}`}
						onError={(e) => {
							e.currentTarget.src = '/placeholder-product.jpg';
						}}
					/>
				</motion.div>

				<motion.div
					className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none"
					initial={{ opacity: 0 }}
					whileHover={{ opacity: 1 }}
					transition={{ duration: 0.3 }}
				/>

				{isOutOfStock && (
					<span className="absolute top-3 left-3 bg-black/70 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full z-10">
						Agotado
					</span>
				)}
				{isLowStock && (
					<span className="absolute top-3 left-3 bg-[var(--color-reno)] text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full z-10">
						Últimas unidades
					</span>
				)}

				<motion.div
					className="absolute bottom-3 right-3 z-10"
					initial={{ y: 10, opacity: 0 }}
					whileHover={{ y: 0, opacity: 1 }}
					transition={{ type: 'spring', stiffness: 400, damping: 22 }}
				>
					<span className="bg-[var(--color-irish)] text-white text-sm font-bold px-3 py-1.5 rounded-full shadow-lg block">
						{formatPrice(product.basePrice)}
					</span>
				</motion.div>
			</div>

			{/* Contenido */}
			<div className="p-4 flex flex-col flex-1 gap-2 relative z-10">
				<p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-beaver)]">{product.category.name}</p>

				<motion.h3
					className="font-bold text-base text-foreground leading-snug line-clamp-2"
					whileHover={{ color: 'var(--color-irish)' }}
					transition={{ duration: 0.2 }}
				>
					{product.name}
				</motion.h3>

				{product.description && (
					<p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed flex-1">{product.description}</p>
				)}

				<div className="flex items-center justify-between pt-3 mt-auto border-t border-border/50">
					<span className="text-lg font-bold text-[var(--color-reno)]">{formatPrice(product.basePrice)}</span>
					<motion.span
						className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-irish)]/60"
						whileHover={{ color: 'var(--color-irish)', x: 2 }}
						transition={{ duration: 0.2 }}
					>
						Ver más
						<motion.svg
							width="12"
							height="12"
							viewBox="0 0 12 12"
							fill="none"
							whileHover={{ x: 2 }}
							transition={{ type: 'spring', stiffness: 400, damping: 20 }}
						>
							<path
								d="M2.5 6H9.5M9.5 6L7 3.5M9.5 6L7 8.5"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</motion.svg>
					</motion.span>
				</div>
			</div>
		</motion.div>
	);
}
