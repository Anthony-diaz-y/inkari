import { Category } from "../types/category.types";
import { Product } from "../types/product.types";

export const filterCategories = (
  categories: Category[],
  searchQuery: string,
  statusFilter: string = "all"
): Category[] => {
  return categories.filter((category) => {
    const matchesSearch =
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && category.isActive) ||
      (statusFilter === "inactive" && !category.isActive);

    return matchesSearch && matchesStatus;
  });
};

export const countProductsByCategory = (
  categoryName: string,
  products: Product[]
): number => {
  return products.filter((product) => product.category === categoryName).length;
};

export const calculateCategoryStats = (
  categories: Category[],
  products: Product[]
) => {
  const totalProducts = products.length;
  const activeCategories = categories.filter((cat) => cat.isActive).length;
  const inactiveCategories = categories.filter((cat) => !cat.isActive).length;
  
  // Contar productos reales por categoría
  const categoriesWithRealCounts = categories.map((category) => ({
    ...category,
    productCount: countProductsByCategory(category.name, products),
  }));

  const totalProductsInCategories = categoriesWithRealCounts.reduce(
    (sum, cat) => sum + cat.productCount,
    0
  );

  const averageProductsPerCategory =
    categories.length > 0
      ? Math.round(totalProductsInCategories / categories.length)
      : 0;

  return {
    totalCategories: categories.length,
    activeCategories,
    inactiveCategories,
    totalProducts,
    totalProductsInCategories,
    averageProductsPerCategory,
    categoriesWithRealCounts,
  };
};

export const generateCategoryId = (): string => {
  return Date.now().toString();
};

