'use client';

import { Category } from '../types/menu';

interface MenuSidebarProps {
  categories: Category[];
  selectedCategory: number | null;
  onSelectCategory: (categoryId: number | null) => void;
}

/**
 * Componente de presentación que muestra la barra lateral con categorías
 * Permite filtrar productos por categoría seleccionada
 */
export default function MenuSidebar({ 
  categories, 
  selectedCategory, 
  onSelectCategory 
}: MenuSidebarProps) {
  return (
    <aside className="w-64 bg-gray-100 p-4">
      <h2 className="text-xl font-bold mb-4">Categorías</h2>
      
      {/* Opción para mostrar todos los productos */}
      <button
        onClick={() => onSelectCategory(null)}
        className={`w-full text-left px-4 py-2 rounded mb-2 ${
          selectedCategory === null 
            ? 'bg-brown-600 text-white' 
            : 'hover:bg-gray-200'
        }`}
      >
        Todos los productos
      </button>

      {/* Lista de categorías */}
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onSelectCategory(category.id)}
          className={`w-full text-left px-4 py-2 rounded mb-2 ${
            selectedCategory === category.id 
              ? 'bg-brown-600 text-white' 
              : 'hover:bg-gray-200'
          }`}
        >
          {category.name}
        </button>
      ))}
    </aside>
  );
}
