import { Category } from "../types/category.types";

export const filterCategories = (
  categories: Category[],
  searchQuery: string,
  statusFilter: string = "all"
): Category[] => {
  return categories.filter((category) => {
    // Protección contra nulos: aseguramos que existan antes de usar toLowerCase()
    const nameMatch = category.name.toLowerCase().includes(searchQuery.toLowerCase());
    const descMatch = category.description 
      ? category.description.toLowerCase().includes(searchQuery.toLowerCase()) 
      : false;

    const matchesSearch = nameMatch || descMatch;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && category.isActive) ||
      (statusFilter === "inactive" && !category.isActive);

    return matchesSearch && matchesStatus;
  });
};
