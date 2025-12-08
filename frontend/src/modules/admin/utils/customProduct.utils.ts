import { CustomProduct } from "../types/customProduct.types";

export const filterCustomProducts = (
  customProducts: CustomProduct[],
  searchQuery: string,
  statusFilter: string = "all"
): CustomProduct[] => {
  return customProducts.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description || "").toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || product.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
};

export const generateCustomProductId = (): string => {
  return Date.now().toString();
};

