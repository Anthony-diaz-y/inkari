export interface Product {
  id: number;
  name: string;
  description: string;
  basePrice: string | number; // Backend envía "12.50"
  stock: number;
  image?: string; // URL de la imagen
  isActive: boolean;
  categoryId: number;
  category?: {
    id: number;
    name: string;
  };
  sizes?: any[];
  isFeatured?: boolean; // Tu backend lo soporta
  
  // Propiedades opcionales
  price?: number; // Alias para basePrice
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductFormValues {
  name: string;
  description: string;
  category: string; // ID como string para el Select
  price: number; // El formulario usa 'price'
  stock: number;
  image?: string | File; // URL o File
  isActive: boolean;
  isFeatured?: boolean;
}

export type ProductCategory = string;
