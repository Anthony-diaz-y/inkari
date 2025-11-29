import { Product } from "../types/product.types";

export const filterProducts = (
  products: Product[],
  searchQuery: string,
  categoryFilter: string
): Product[] => {
  return products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      categoryFilter === "all" || product.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });
};

export const calculateTotalStock = (products: Product[]): number => {
  return products.reduce((sum, product) => sum + product.stock, 0);
};

export const generateProductId = (): string => {
  return Date.now().toString();
};
