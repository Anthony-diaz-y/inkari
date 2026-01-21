'use client';

import MenuGrid from '../components/MenuGrid';
import MenuSidebar from '../components/MenuSidebar';
import { useMenuData } from '../hooks/useMenuData';

export default function MenuContainer() {
  const {
    categories,
    selectedCategory,
    loading,
    error,
    filterByCategory,
    getProductsByCategory
  } = useMenuData();

  // Loading state estilo Starbucks
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F7F7F7]">
        <div className="text-center">
          <div className="
            w-16 h-16 border-4 border-[#6F4E37] border-t-transparent 
            rounded-full animate-spin mx-auto mb-4
          "></div>
          <p className="text-[#1E3932] font-medium text-lg">
            Preparando tu menú...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F7F7F7]">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold text-[#1E3932] mb-2">
            Algo salió mal
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="
              bg-[#6F4E37] text-white px-6 py-3 rounded-full
              font-medium hover:bg-[#5A3E2B] transition-colors
            "
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#FDFBFA]">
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
