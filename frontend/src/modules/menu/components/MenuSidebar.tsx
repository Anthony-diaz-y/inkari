'use client';

import { motion } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { Category } from '../types/menu';
import { menuService } from '../services/menuService';

interface MenuSidebarProps {
	categories: Category[];
	selectedCategory: number | null;
	onSelectCategory: (categoryId: number | null) => void;
}

export default function MenuSidebar({ categories, selectedCategory, onSelectCategory }: MenuSidebarProps) {
	const queryClient = useQueryClient();

	const handlePrefetch = (categoryId: number | null) => {
		queryClient.prefetchQuery({
			queryKey: ['menu', 'products', categoryId],
			queryFn: () => menuService.getProducts(categoryId || undefined),
			staleTime: 1000 * 60 * 5,
		});
	};

	const allItems = [{ id: null, name: 'Todo el menú' }, ...categories];

	return (
		<div className="flex flex-col gap-2">
			{/* Header */}
			<div className="mb-4 px-1">
				<p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--color-beaver)] mb-1">Explorar</p>
				<h2 className="text-2xl font-bold text-foreground leading-tight">Menú</h2>
			</div>

			{/* Categorías */}
			<nav className="flex flex-col gap-1">
				{allItems.map((item, index) => {
					const isActive = selectedCategory === item.id;
					return (
						<motion.button
							key={item.id ?? 'all'}
							initial={{ opacity: 0, x: -12 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ delay: index * 0.05, duration: 0.3 }}
							onClick={() => onSelectCategory(item.id)}
							onMouseEnter={() => handlePrefetch(item.id)}
							className={`relative w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group overflow-hidden ${
								isActive ? 'text-white' : 'text-muted-foreground hover:text-foreground hover:bg-[var(--color-spanish)]/30'
							}`}
						>
							{/* Fondo activo animado */}
							{isActive && (
								<motion.span
									layoutId="activeCategory"
									className="absolute inset-0 bg-[var(--color-irish)] rounded-xl"
									style={{ zIndex: 0 }}
									transition={{ type: 'spring', stiffness: 380, damping: 30 }}
								/>
							)}
							<span className="relative z-10 flex items-center gap-3">
								{/* Dot indicator */}
								<span
									className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-all duration-200 ${
										isActive ? 'bg-white/70' : 'bg-[var(--color-spanish)] group-hover:bg-[var(--color-reno)]'
									}`}
								/>
								{item.name}
							</span>
						</motion.button>
					);
				})}
			</nav>

			{/* Separador decorativo */}
			<div className="my-4 h-px bg-gradient-to-r from-[var(--color-spanish)]/60 to-transparent" />

			{/* Info card */}
			<div className="rounded-2xl bg-[var(--color-spanish)]/20 border border-[var(--color-spanish)]/40 p-4">
				<p className="text-[11px] text-[var(--color-beaver)] leading-relaxed font-medium">
					☕ Productos de especialidad preparados con granos peruanos de origen único.
				</p>
			</div>
		</div>
	);
}
