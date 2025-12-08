export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  //TODO: posible lógica de adición
  productCount: number;
}

export type CategoryFormValues = Omit<Category, "id" | "productCount">;

