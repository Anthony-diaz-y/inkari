import { Category, Product } from '../types/menu';
import ProductCard from './ProductCard';

interface MenuGridProps {
  productsByCategory: Array<{
    category: Category;
    products: Product[];
  }>;
}

/**
 * Componente que renderiza productos agrupados por categorías
 * Muestra un grid responsivo de cards de productos
 */
export default function MenuGrid({ productsByCategory }: MenuGridProps) {
  return (
    <main className="flex-1 p-6">
      <h1 className="text-3xl font-bold mb-6">Menú</h1>

      {productsByCategory.map(({ category, products }) => {
        // Solo mostrar categorías que tengan productos
        if (products.length === 0) return null;

        return (
          <section key={category.id} className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-brown-700">
              {category.name}
            </h2>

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
        <p className="text-center text-gray-500 mt-10">
          No hay productos disponibles en este momento
        </p>
      )}
    </main>
  );
}
