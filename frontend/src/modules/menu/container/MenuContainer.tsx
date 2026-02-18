'use client';

import { Button } from '@/components/ui/button';
import { InkariLoading } from '@/shared/ui/InkariLoading';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import MenuGrid from '../components/MenuGrid';
import MenuSidebar from '../components/MenuSidebar';
import MenuSidebarSkeleton from '../components/Skeletons/MenuSidebarSkeleton';
import { useMenuData } from '../hooks/useMenuData';

export default function MenuContainer() {
	const searchParams = useSearchParams();
	const { categories, selectedCategory, loadingCategories, loadingProducts, error, filterByCategory, getProductsByCategory } =
		useMenuData();

	useEffect(() => {
		const catSlug = searchParams.get('category');
		if (!categories.length) return;
		if (catSlug) {
			const found = categories.find((c) => c.name.toLowerCase().replace(/ /g, '-') === catSlug);
			if (found && found.id !== selectedCategory) filterByCategory(found.id);
		} else if (selectedCategory !== null) {
			filterByCategory(null);
		}
	}, [categories, searchParams, filterByCategory, selectedCategory]);

	const handleSelectCategory = useCallback(
		(id: number | null) => {
			filterByCategory(id);
			const url = new URL(window.location.href);
			if (id) {
				const cat = categories.find((c) => c.id === id);
				url.searchParams.set('category', cat?.name.toLowerCase().replace(/ /g, '-') || '');
			} else {
				url.searchParams.delete('category');
				window.scrollTo({ top: 0, behavior: 'smooth' });
			}
			window.history.pushState({}, '', url.toString());
		},
		[categories, filterByCategory],
	);

	if (error && !categories.length) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-background">
				<div className="text-center p-10 bg-card rounded-3xl shadow-xl border border-border">
					<p className="text-destructive font-semibold mb-4">{error}</p>
					<Button onClick={() => window.location.reload()} className="bg-primary hover:bg-[var(--color-irish)]">
						Reintentar
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
				<div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
					{/* Sidebar */}
					<aside className="lg:w-60 flex-shrink-0">
						<div className="lg:sticky lg:top-24">
							{loadingCategories ? (
								<MenuSidebarSkeleton />
							) : (
								<MenuSidebar
									categories={categories}
									onSelectCategory={handleSelectCategory}
									selectedCategory={selectedCategory}
								/>
							)}
						</div>
					</aside>

					{/* Main content */}
					<main className="flex-1 min-w-0 pb-32">
						{loadingProducts ? (
							<div className="flex flex-col items-center justify-center py-40">
								<InkariLoading />
							</div>
						) : (
							<MenuGrid productsByCategory={getProductsByCategory()} />
						)}
					</main>
				</div>
			</div>
		</div>
	);
}
