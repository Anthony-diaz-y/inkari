"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

import { CustomizationCategory } from "../../types/customization.types";
import { CustomizationCategorySchemaType } from "../../schemas/customization-category.schema";

import {
  getCustomizationCategoriesAction,
  createCustomizationCategoryAction,
  updateCustomizationCategoryAction,
  deleteCustomizationCategoryAction,
  toggleCustomizationCategoryStatusAction,
} from "../../actions/customization-category.actions";

export const useCustomizationCategories = () => {
  const [categories, setCategories] = useState<CustomizationCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshCategories = useCallback(async () => {
    try {
      const data = await getCustomizationCategoriesAction();
      setCategories(data as CustomizationCategory[]);
    } catch (error) {
      toast.error("Error al cargar categorías de personalización");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCategories();
  }, [refreshCategories]);

  const addCategory = useCallback(
    async (data: CustomizationCategorySchemaType) => {
      const result = await createCustomizationCategoryAction(data);
      if (result.success) {
        toast.success("Categoría creada exitosamente");
        refreshCategories();
        return true;
      }
      toast.error(result.error || "Error al crear");
      return false;
    },
    [refreshCategories]
  );

  const updateCategory = useCallback(
    async (id: number, data: CustomizationCategorySchemaType) => {
      const result = await updateCustomizationCategoryAction(id, data);
      if (result.success) {
        toast.success("Categoría actualizada exitosamente");
        refreshCategories();
        return true;
      }
      toast.error(result.error || "Error al actualizar");
      return false;
    },
    [refreshCategories]
  );

  const deleteCategory = useCallback(
    async (id: number) => {
      const result = await deleteCustomizationCategoryAction(id);
      if (result.success) {
        toast.success("Categoría eliminada exitosamente");
        refreshCategories();
        return true;
      }
      toast.error(result.error || "Error al eliminar");
      return false;
    },
    [refreshCategories]
  );

  const toggleCategoryActive = useCallback(async (id: number, currentStatus: boolean) => {
    // optimistic
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, isActive: !currentStatus } : cat))
    );

    const result = await toggleCustomizationCategoryStatusAction(id, !currentStatus);

    if (result.success) {
      toast.success(`Categoría ${!currentStatus ? "activada" : "desactivada"}`);
    } else {
      // rollback
      setCategories((prev) =>
        prev.map((cat) => (cat.id === id ? { ...cat, isActive: currentStatus } : cat))
      );
      toast.error(result.error || "Error al actualizar estado");
    }
  }, []);

  return {
    categories,
    loading,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryActive,
    refreshCategories,
  };
};
