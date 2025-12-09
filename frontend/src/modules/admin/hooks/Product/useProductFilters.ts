import { useState, useMemo } from "react";
import { Product } from "../../types/product.types";
import { filterProducts } from "../../utils/product.utils";

export const useProductFilters = (products: Product[]) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredProducts = useMemo(() => {
    return filterProducts(products, searchQuery, categoryFilter, statusFilter);
  }, [products, searchQuery, categoryFilter, statusFilter]);

  return {
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    filteredProducts,
  };
};

