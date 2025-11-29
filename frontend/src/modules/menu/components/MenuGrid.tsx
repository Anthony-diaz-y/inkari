import { Category, MenuItem } from "../types/menu";
import ProductCard from "./ProductCard";

interface MenuGridProps {
  items: MenuItem[];
  categories: Category[];
}

export default function MenuGrid({ items, categories }: MenuGridProps) {
  return (
    <main className="flex-1 p-8">
      <div className="mb-12 pb-6">
        <h1 className="text-4xl font-bold text-foreground">Menú</h1>
      </div>

      {categories.map((category) => {
        const categoryItems = items.filter(
          (item) => item.category === category.id
        );

        return (
          <section key={category.id} className="mb-16">
            <div className="mb-8 pb-4 border-b-2 border-secondary">
              <h2 className="text-2xl font-bold text-foreground tracking-wide">
                {category.label}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {categoryItems.map((item) => (
                <div
                  key={item.id}
                  className="transition-transform duration-300 hover:translate-y-1"
                >
                  <ProductCard item={item} />
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
