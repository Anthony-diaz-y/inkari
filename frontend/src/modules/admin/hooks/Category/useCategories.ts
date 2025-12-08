import { useState, useCallback } from "react";
import { toast } from "sonner";
import { Category } from "../../types/category.types";
import { initialCategories } from "../../adapters/category.adapter";
import { generateCategoryId } from "../../utils/category.utils";

export const useCategories = (initialData: Category[] = initialCategories) => {
  const [categories, setCategories] = useState<Category[]>(initialData);

  const addCategory = useCallback((newCategory: Omit<Category, "id" | "productCount">) => {
    const category: Category = {
      ...newCategory,
      id: generateCategoryId(),
      productCount: 0,
    };
    setCategories((prev) => [category, ...prev]);
    toast.success("Categoría agregada exitosamente");
  }, []);

  const updateCategory = useCallback((updatedCategory: Category) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === updatedCategory.id ? updatedCategory : c))
    );
    toast.success("Categoría actualizada exitosamente");
  }, []);

  const deleteCategory = useCallback((categoryId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    toast.success("Categoría eliminada exitosamente");
  }, []);

  const toggleCategoryActive = useCallback((categoryId: string) => {
    let shouldShowToast = false;
    let newIsActive = false;
    
    setCategories((prev) => {
      const category = prev.find((c) => c.id === categoryId);
      if (category) {
        newIsActive = !category.isActive;
        shouldShowToast = true;
        return prev.map((c) =>
          c.id === categoryId ? { ...c, isActive: newIsActive } : c
        );
      }
      return prev;
    });
    
    if (shouldShowToast) {
      toast.success(
        `Categoría ${newIsActive ? "activada" : "desactivada"} exitosamente`
      );
    }
  }, []);

  const saveCategory = useCallback(
    (category: Category | Omit<Category, "id" | "productCount">) => {
      if ("id" in category) {
        updateCategory(category);
      } else {
        addCategory(category);
      }
    },
    [addCategory, updateCategory]
  );

  return {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryActive,
    saveCategory,
    setCategories,
  };
};

