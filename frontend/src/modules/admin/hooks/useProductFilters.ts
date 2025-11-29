import { useState, useMemo } from "react";
import { Product } from "../types/product.types";
import { filterProducts } from "../utils/product.utils";

export const useProductFilters = (products: Product[]) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredProducts = useMemo(() => {
    return filterProducts(products, searchQuery, categoryFilter);
  }, [products, searchQuery, categoryFilter]);

  return {
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    filteredProducts,
  };
};

