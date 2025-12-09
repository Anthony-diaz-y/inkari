export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  image?: string;
  isActive: boolean;
}

export type ProductFormValues = Omit<Product, "id">;

export type ProductCategory = 
  | "Café en Grano"
  | "Café Molido"
  | "Bebidas Frías"
  | "Bebidas Calientes"
  | "Repostería"
  | "Accesorios";

