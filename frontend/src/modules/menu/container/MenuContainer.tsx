'use client';

import { useState } from 'react';
import MenuGrid from '../components/MenuGrid';
import MenuSidebar from '../components/MenuSidebar';
import { ProductCustomizeModal } from '../components/ProductCustomizeModal';
import { useMenuData } from '../hooks/useMenuData';
import { useCartStore } from '@/modules/cart/store/cartStore';

export default function MenuContainer() {
  const { categories, selectedCategory, loading, error, filterByCategory, getProductsByCategory } =
    useMenuData();

  // Estado del modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);

  // Cart store
  const addItem = useCartStore((state) => state.addItem);

  // Abrir modal de personalización
  const handleProductClick = (productId: number) => {
    setSelectedProductId(productId);
    setModalOpen(true);
  };

  // Agregar al carrito desde el modal
  const handleAddToCart = (cartItemData: any) => {
    // Transformar los datos del modal al formato del cartStore
    const cartItem = {
      id: generateCartItemId(cartItemData), // ID único por combinación
      productId: cartItemData.productId,
      name: cartItemData.productName,
      image: cartItemData.image || '/placeholder-product.jpg',
      price: cartItemData.totalPrice, // Precio unitario con modificadores
      quantity: cartItemData.quantity,
      sizeId: cartItemData.selectedSize?.sizeId || 0,
      sizeName: cartItemData.selectedSize?.sizeName || 'Normal',
      customizations:
        cartItemData.customizations?.flatMap((cust: any) =>
          cust.options.map((opt: any) => ({
            id: opt.optionId,
            name: opt.optionName,
            priceModifier: opt.priceModifier,
          }))
        ) || [],
    };

    addItem(cartItem);
  };

  // Generar ID único basado en la combinación de producto + tamaño + opciones
  const generateCartItemId = (cartItemData: any) => {
    const base = `${cartItemData.productId}-${cartItemData.selectedSize?.sizeId || 0}`;
    const optionsStr = cartItemData.customizations
      ?.flatMap((c: any) => c.options.map((o: any) => o.optionId))
      .sort()
      .join('-');
    return `${base}-${optionsStr || 'default'}`;
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-[#5D4032] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-gray-600 font-medium">Preparando tu menú...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md text-center">
          <p className="text-red-600 font-semibold text-lg">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-[#5D4032] text-white rounded-lg hover:bg-[#4a3328] transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <aside className="lg:w-64 flex-shrink-0">
              <div className="lg:sticky lg:top-24">
                <MenuSidebar
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={filterByCategory}
                />
              </div>
            </aside>

            {/* Grid de productos */}
            <main className="flex-1">
              <MenuGrid
                productsByCategory={getProductsByCategory()}
                onProductClick={handleProductClick}
              />
            </main>
          </div>
        </div>
      </div>

      {/* Modal de personalización */}
      <ProductCustomizeModal
        productId={selectedProductId}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onAddToCart={handleAddToCart}
      />
    </>
  );
}
