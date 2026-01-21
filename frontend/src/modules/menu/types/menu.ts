// Interfaces que representan la estructura de datos que viene del backend

export interface Category {
  id: number;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
}

export interface ProductSize {
  id: number;
  name: string;
  priceModifier: number;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  basePrice: number;
  stock: number;
  image: string;
  categoryId: number;
  isActive: boolean;
  category: {
    id: number;
    name: string;
  };
  sizes?: ProductSize[];
}

// Interface extendida que incluye personalizaciones (para detalle de producto)
export interface ProductDetail extends Product {
  customizations?: ProductCustomization[];
}

export interface CustomizationOption {
  id: number;
  name: string;
  priceModifier: number;
  isActive: boolean;
}

export interface CustomizationCategory {
  id: number;
  name: string;
  multipleSelect: boolean;
  required: boolean;
  options: CustomizationOption[];
}

export interface ProductCustomization {
  id: number;
  customizationCategory: CustomizationCategory;
}
