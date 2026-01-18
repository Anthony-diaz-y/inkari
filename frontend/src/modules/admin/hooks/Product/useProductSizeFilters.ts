import { useState, useMemo } from "react";
import { ProductSize } from "../../types/product-size.types";

export const useProductSizeFilters = (sizes: ProductSize[]) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredSizes = useMemo(() => {
    return sizes.filter((size) => {
      // Filtro por nombre
      const matchesSearch = size.name.toLowerCase().includes(searchTerm.toLowerCase());

      // Filtro por estado
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "active"
            ? size.isActive
            : !size.isActive;

      return matchesSearch && matchesStatus;
    });
  }, [sizes, searchTerm, statusFilter]);

  return {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    filteredSizes,
  };
};
