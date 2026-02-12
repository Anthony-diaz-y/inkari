export interface CustomizationOption {
  id: number;
  categoryId: number;
  name: string;
  description?: string | null;
  priceModifier: string;
  isDefault: boolean;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomizationCategory {
  id: number;
  name: string;
  description: string | null;
  selectionType: "single" | "multiple";
  maxSelections: number | null;
  minSelections: number;
  isRequired: boolean;
  sortOrder: number;
  isActive: boolean;
  options: CustomizationOption[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductCustomization {
  id: number;
  productId: number;
  customizationCategoryId: number;
  isRequired: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  customizationCategory: CustomizationCategory;
}

export interface ProductSize {
  id: number;
  productId: number;
  sizeId: number;
  priceModifier: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  size: {
    id: number;
    name: string;
    volume: string;
  };
}

// Nueva interfaz para la categoría completa según tu JSON
export interface Category {
  id: number;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PopularProduct {
  id: number;
  name: string;
  description: string;
  basePrice: string;
  stock: number;
  image: string;
  isActive: boolean;
  categoryId: number;
  category: Category;
  createdAt: string;
  updatedAt: string;

  sizes: ProductSize[];
  customizations: ProductCustomization[];
}
