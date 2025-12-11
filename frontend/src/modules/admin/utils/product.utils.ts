import { Product } from "../types/product.types";

export const filterProducts = (
  products: Product[],
  searchQuery: string,
  categoryFilter: string,
  statusFilter: string = "all"
): Product[] => {
  return products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    //  DESPUÉS (CORREGIDO PARA BACKEND):
    const matchesCategory =
      categoryFilter === "all" || product.category?.name === categoryFilter;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && product.isActive) ||
      (statusFilter === "inactive" && !product.isActive);

    return matchesSearch && matchesCategory && matchesStatus;
  });
};

export const calculateTotalStock = (products: Product[]): number => {
  return products.reduce((sum, product) => sum + product.stock, 0);
};

export const generateProductId = (): string => {
  return Date.now().toString();
};
