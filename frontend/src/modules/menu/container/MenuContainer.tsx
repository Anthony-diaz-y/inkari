'use client';

import MenuGrid from '../components/MenuGrid';
import MenuSidebar from '../components/MenuSidebar';
import { useMenuData } from '../hooks/useMenuData';

/**
 * Contenedor principal del módulo de menú
 * Responsable de orquestar la obtención de datos y pasarlos a los componentes hijos
 */
export default function MenuContainer() {
  const {
    categories,
    products,
    selectedCategory,
    loading,
    error,
    filterByCategory,
    getProductsByCategory
  } = useMenuData();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">Cargando menú...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="flex gap-4">
      <MenuSidebar 
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={filterByCategory}
      />
      <MenuGrid 
        productsByCategory={getProductsByCategory()} 
      />
    </div>
  );
}
