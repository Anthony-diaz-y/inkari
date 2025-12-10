export interface Category {
  id: number;
  name: string;
  description?: string | null; 
  image?: string | null;       
  isActive: boolean;
  productCount?: number;
}

// Esto se actualiza automáticamente gracias a los cambios de arriba
export type CategoryFormValues = Omit<Category, "id" | "productCount">;