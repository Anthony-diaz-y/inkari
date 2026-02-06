'use client';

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
	productsByCategory: Array<{
		category: Category;
		products: ProductDetail[];
	}>;
}

export default function MenuGrid({ productsByCategory }: MenuGridProps) {
	return (
		<div className="space-y-12">
			{/* Header */}
			<div className="text-center space-y-2">
				<h1 className="text-4xl font-bold text-gray-900">Nuestro Menú</h1>
				<p className="text-gray-600">Descubre la experiencia Inkari</p>
			</div>

			{/* Contenido */}
			<div className="space-y-16">
				{productsByCategory.map(({ category, products }) => {
					if (products.length === 0) return null;

					return (
						<div key={category.id} className="space-y-8 scroll-mt-32">
							{/* Título de categoría */}
							<div className="flex items-center gap-4">
								<h2 className="text-2xl font-bold text-gray-900">{category.name}</h2>
								<div className="flex-1 h-px bg-gradient-to-r from-gray-300 to-transparent" />
							</div>

							{/* Grid de productos */}
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
								{products.map((product) => (
									<Link
										key={product.id}
										href={`/ecommerce/menu/product/${slugify(product.name)}`}
										className="block transition-transform active:scale-95"
									>
										<ProductCard product={product} />
									</Link>
								))}
							</div>
						</div>
					);
				})}
			</div>

			{/* Mensaje cuando no hay productos */}
			{productsByCategory.every((group) => group.products.length === 0) && (
				<div className="text-center py-20">
					<div className="inline-block p-6 bg-white rounded-2xl shadow-lg">
						<p className="text-gray-900 font-semibold text-lg">No hay productos disponibles</p>
						<p className="text-gray-500 text-sm mt-2">Intenta con otra categoría</p>
					</div>
				</div>
			)}
		</div>
	);
}
