'use client';

import { Category, Product } from '../types/menu';
import ProductCard from './ProductCard';

interface MenuGridProps {
  productsByCategory: Array<{
    category: Category;
    products: Product[];
  }>;
}

/**
 * Grid principal que muestra productos organizados por categorías
 */
export default function MenuGrid({ productsByCategory }: MenuGridProps) {
  return (
    <main className="flex-1 bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10 px-8 py-6">
        <h1 className="text-3xl font-bold text-[#1E3932]">Nuestro Menú</h1>
        <p className="text-gray-600 mt-1">Descubre la experiencia Inkari</p>
      </div>

      {/* Contenido */}
      <div className="px-8 py-6">
        {productsByCategory.map(({ category, products }) => {
          if (products.length === 0) return null;

          return (
            <section key={category.id} className="mb-12">
              {/* Título de categoría con línea decorativa */}
              <div className="flex items-center mb-6">
                <h2 className="text-2xl font-bold text-[#1E3932]">
                  {category.name}
                </h2>
                <div className="flex-1 h-px bg-gray-300 ml-4"></div>
              </div>

              {/* Grid de productos */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          );
        })}

        {/* Mensaje cuando no hay productos */}
        {productsByCategory.every(group => group.products.length === 0) && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-4xl">☕</span>
            </div>
            <p className="text-xl text-gray-600 font-medium">
              No hay productos disponibles
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Intenta con otra categoría
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
