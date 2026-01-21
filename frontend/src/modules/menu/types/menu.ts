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
  priceModifier: string | number; // Sequelize DECIMAL puede venir como string
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  basePrice: string | number; // Sequelize DECIMAL puede venir como string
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

export interface ProductDetail extends Product {
  customizations?: ProductCustomization[];
}

export interface CustomizationOption {
  id: number;
  name: string;
  priceModifier: string | number; // Sequelize DECIMAL puede venir como string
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

/**
 * Convierte un valor que puede ser string o number a number
 * Útil para manejar valores DECIMAL de Sequelize
 */
export const toNumber = (value: string | number): number => {
  return typeof value === 'string' ? parseFloat(value) : value;
};
