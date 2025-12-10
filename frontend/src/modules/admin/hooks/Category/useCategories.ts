import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Category } from "../../types/category.types";
//  Importamos el tipo del Schema de Zod
import { CategorySchemaType } from "../../schemas/category.schema";

import { 
    getCategoriesAction, 
    createCategoryAction, 
    updateCategoryAction, 
    deleteCategoryAction,
    toggleCategoryStatusAction 
} from "../../actions/category.actions";

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Recargar datos
  const refreshCategories = useCallback(async () => {
    try {
        const data = await getCategoriesAction();
        // Aseguramos a TS que lo que viene es un array de categorías
        setCategories(data as Category[]); 
    } catch (error) {
        toast.error("Error al cargar categorías");
    } finally {
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCategories();
  }, [refreshCategories]);

  // --- CREAR ---
  // 👇 CAMBIO: Usamos CategorySchemaType para coincidir con la Server Action
  const addCategory = useCallback(async (data: CategorySchemaType) => {
    const result = await createCategoryAction(data);
    if (result.success) {
        toast.success("Categoría creada exitosamente");
        refreshCategories(); 
        return true;
    } else {
        toast.error(result.error || "Error al crear");
        return false;
    }
  }, [refreshCategories]);

  // --- ACTUALIZAR ---
  // 👇 CAMBIO: Aquí también, usamos CategorySchemaType
  const updateCategory = useCallback(async (id: number, data: CategorySchemaType) => {
    const result = await updateCategoryAction(id, data);
    if (result.success) {
        toast.success("Categoría actualizada exitosamente");
        refreshCategories();
        return true;
    } else {
        toast.error(result.error || "Error al actualizar");
        return false;
    }
  }, [refreshCategories]);

  // --- ELIMINAR ---
  const deleteCategory = useCallback(async (id: number) => {
    const result = await deleteCategoryAction(id);
    if (result.success) {
        toast.success("Categoría eliminada exitosamente");
        refreshCategories();
        return true;
    } else {
        toast.error(result.error || "Error al eliminar");
        return false;
    }
  }, [refreshCategories]);

  // --- TOGGLE ---
  const toggleCategoryActive = useCallback(async (id: number, currentStatus: boolean) => {
    // Optimistic Update
    setCategories(prev => prev.map(cat => 
        cat.id === id ? { ...cat, isActive: !currentStatus } : cat
    ));

    const result = await toggleCategoryStatusAction(id, !currentStatus);
    
    if (result.success) {
        toast.success(`Categoría ${!currentStatus ? "activada" : "desactivada"}`);
    } else {
        // Rollback si falla
        setCategories(prev => prev.map(cat => 
            cat.id === id ? { ...cat, isActive: currentStatus } : cat
        ));
        toast.error("Error al actualizar estado");
    }
  }, []);

  return {
    categories,
    loading,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryActive,
    refreshCategories
  };
};