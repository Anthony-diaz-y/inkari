export interface SizeLite {
  id: number;
  name: string;
  volume?: string | null;
  basePriceModifier?: number;
  isActive?: boolean;
}

export interface ProductSizeLink {
  id: number; // ProductSize.id (vinculación)
  productId: number;
  sizeId?: number; // por si backend lo expone
  priceModifier: number | string;
  isActive: boolean;
  size?: SizeLite; // include: { as: 'size' }
}

export interface CustomizationCategoryLite {
  id: number;
  name: string;
  description?: string | null;
  isActive: boolean;
  sortOrder?: number;
  selectionType?: "single" | "multiple";
  isRequired?: boolean;
}

export interface ProductCustomizationLink {
  id: number; // ProductCustomization.id (vinculación)
  productId: number;
  customizationCategoryId?: number;
  isRequired?: boolean;
  sortOrder?: number;
  customizationCategory?: CustomizationCategoryLite; // include: { as: 'customizationCategory' }
}

export interface CustomizableProduct {
  id: number;
  name: string;
  price?: number;
  image?: string;
  isActive?: boolean;

  category?: { id: number; name: string };

  // Lo que devuelve getCustomizableProducts
  sizes?: ProductSizeLink[];
  customizations?: ProductCustomizationLink[];

  sizesCount?: number;
  customizationsCount?: number;
}


// ========================================
//  INTERFACES (CLIENTE)
// ========================================

// Tamaño con precio display para cliente
export interface ProductSizeForClient {
  id: number;
  sizeId: number;
  name: string;
  volume?: string;
  priceModifier: number;
  displayPrice: string; // "Incluido" o "+S/ 3.00"
}

// Opción de personalización para cliente
export interface CustomizationOptionForClient {
  id: number;
  name: string;
  description?: string;
  priceModifier: number;
  isIncluded: boolean;
  displayPrice: string;
}

// Categoría de personalización detallada para cliente
export interface CustomizationCategoryForClient {
  id: number;
  name: string;
  description?: string;
  selectionType: 'single' | 'multiple';
  maxSelections?: number;
  minSelections?: number;
  isRequired: boolean;
}

// Vinculación completa de personalización para cliente
export interface ProductCustomizationForClient {
  id: number;
  sortOrder: number;
  isRequired: boolean;
  category: CustomizationCategoryForClient;
  options: CustomizationOptionForClient[];
}

// Producto completo con opciones de personalización (para modal del cliente)
export interface ProductWithCustomization {
  id: number;
  name: string;
  description?: string;
  basePrice: number;
  image?: string;
  category?: {
    id: number;
    name: string;
  };
  isCustomizable: boolean;
  sizes: ProductSizeForClient[];
  customizations: ProductCustomizationForClient[];
}

// Personalización seleccionada en el carrito
export interface CartItemCustomization {
  categoryId: number;
  categoryName: string;
  options: {
    optionId: number;
    optionName: string;
    priceModifier: number;
  }[];
}

// Item del carrito con personalización
export interface CartItemWithCustomization {
  productId: number;
  productName: string;
  basePrice: number;
  quantity: number;
  image?: string;
  selectedSize?: {
    sizeId: number;
    sizeName: string;
    priceModifier: number;
  };
  customizations: CartItemCustomization[];
  totalPrice: number; // Precio unitario con todos los modificadores
}