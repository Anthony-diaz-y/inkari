import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { ProductSize, ProductSizeFormValues } from "../../types/product-size.types";
import {
  getProductSizesAction,
  createProductSizeAction,
  updateProductSizeAction,
  deleteProductSizeAction
} from "../../actions/product-size.actions";

export const useProductSizes = (productId: number) => {
  const [sizes, setSizes] = useState<ProductSize[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar tamaños
  const refreshSizes = useCallback(async () => {
    if (!productId) return;
    try {
      setLoading(true);
      const data = await getProductSizesAction(productId);
      if (Array.isArray(data)) {
        setSizes(data);
      } else {
        setSizes([]);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error al cargar tamaños");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    refreshSizes();
  }, [refreshSizes]);

  // Guardar (Crear/Editar)
  const saveSize = useCallback(async (data: ProductSizeFormValues & { id?: number }) => {
    try {
      let result;
      if (data.id) {
        result = await updateProductSizeAction(data.id, data);
      } else {
        result = await createProductSizeAction(productId, data);
      }

      if (result.success) {
        toast.success(result.message);
        refreshSizes();
        return true;
      } else {
        toast.error(result.error || "Error al guardar");
        return false;
      }
    } catch (error) {
      toast.error("Error inesperado");
      return false;
    }
  }, [productId, refreshSizes]);

  // Eliminar
  const deleteSize = useCallback(async (id: number) => {
    try {
      const result = await deleteProductSizeAction(id);
      if (result.success) {
        toast.success(result.message);
        refreshSizes();
        return true;
      } else {
        toast.error(result.error);
        return false;
      }
    } catch (error) {
      toast.error("Error al eliminar");
      return false;
    }
  }, [refreshSizes]);

  // Toggle Estado (Optimista)
  const toggleSizeActive = useCallback(async (id: number, currentStatus: boolean) => {
    // 1. Optimistic Update
    setSizes(prev => prev.map(s =>
      s.id === id ? { ...s, isActive: !currentStatus } : s
    ));

    try {
      const { toggleProductSizeStatusAction } = await import("../../actions/product-size.actions");
      const result = await toggleProductSizeStatusAction(id, !currentStatus);

      if (result.success) {
        toast.success(result.message);
      } else {
        // Rollback
        setSizes(prev => prev.map(s =>
          s.id === id ? { ...s, isActive: currentStatus } : s
        ));
        toast.error(result.error);
      }
    } catch (error) {
      // Rollback
      setSizes(prev => prev.map(s =>
        s.id === id ? { ...s, isActive: currentStatus } : s
      ));
      toast.error("Error de conexión");
    }
  }, []);

  return {
    sizes,
    loading,
    refreshSizes,
    saveSize,
    deleteSize,
    toggleSizeActive
  };
};
