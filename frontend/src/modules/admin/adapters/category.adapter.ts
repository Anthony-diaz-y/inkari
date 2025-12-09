import { Category } from "../types/category.types";

export const initialCategories: Category[] = [
  {
    id: "1",
    name: "Bebidas Calientes",
    description: "Cafés, tés y bebidas calientes",
    image: "",
    productCount: 0, // Se calculará dinámicamente
    isActive: true,
  },
  {
    id: "2",
    name: "Bebidas Frías",
    description: "Refrescantes bebidas frías",
    image: "",
    productCount: 0, // Se calculará dinámicamente
    isActive: true,
  },
  {
    id: "3",
    name: "Postres",
    description: "Dulces y postres",
    image: "",
    productCount: 0, // Se calculará dinámicamente
    isActive: true,
  },
];

