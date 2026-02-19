// src/app/ecommerce/menu/product/[slug]/page.tsx
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetailsContainer from '@/modules/menu/container/ProductDetails';
import { menuService } from '@/modules/menu/services/menuService';

interface Props {
	params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug } = await params;
	try {
		const product = await menuService.getProductBySlug(slug);
		if (!product) return { title: 'Producto no encontrado | Inkari' };

		return {
			title: `${product.name} | Inkari Coffee`,
			description: product.description,
			openGraph: {
				title: product.name,
				description: product.description,
				images: [product.image],
			},
		};
	} catch {
		return { title: 'Producto | Inkari Coffee' };
	}
}

export default async function Page({ params }: Props) {
	const { slug } = await params;

	try {
		const product = await menuService.getProductBySlug(slug);
		if (!product) return notFound();

		return (
			<main className="min-h-screen bg-background">
				<ProductDetailsContainer initialProduct={product} />
			</main>
		);
	} catch (error) {
		console.error('Error loading product page:', error);
		return notFound();
	}
}
