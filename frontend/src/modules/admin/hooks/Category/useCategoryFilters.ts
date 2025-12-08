import { useState, useMemo } from "react";
import { Category } from "../../types/category.types";
import { filterCategories } from "../../utils/category.utils";

export const useCategoryFilters = (categories: Category[]) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredCategories = useMemo(() => {
    return filterCategories(categories, searchQuery, statusFilter);
  }, [categories, searchQuery, statusFilter]);

  return {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    filteredCategories,
  };
};

