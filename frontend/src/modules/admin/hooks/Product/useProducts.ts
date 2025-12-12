import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Product } from "../../types/product.types";
import { ProductSchemaType } from "../../schemas/product.schema";

import { 
    getProductsAction, 
    createProductAction, 
    updateProductAction, 
    deleteProductAction,
    toggleProductStatusAction 
} from "../../actions/product.actions";

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshProducts = useCallback(async () => {
    try {
        setLoading(true);
        const data = await getProductsAction();
        if (Array.isArray(data)) {
            setProducts(data as Product[]);
        } else {
            setProducts([]);
        }
    } catch (error) {
        console.error(error);
        toast.error("Error al cargar productos");
    } finally {
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  // USAMOS ProductSchemaType
  // Aceptamos el esquema del formulario + el ID opcional para edición
  const saveProduct = useCallback(async (data: ProductSchemaType & { id?: number }) => {
    try {
        let result;
        if (data.id) {
            result = await updateProductAction(data.id, data);
        } else {
            result = await createProductAction(data);
        }

        if (result.success) {
            toast.success(result.message);
            refreshProducts();
            return true;
        } else {
            toast.error(result.error || "Error al guardar");
            return false;
        }
    } catch (error) {
        toast.error("Error inesperado");
        return false;
    }
  }, [refreshProducts]);

  const deleteProduct = useCallback(async (id: number) => {
    try {
        const result = await deleteProductAction(id);
        if (result.success) {
            toast.success(result.message);
            refreshProducts();
            return true;
        } else {
            toast.error(result.error);
            return false;
        }
    } catch (error) {
        toast.error("Error al eliminar");
        return false;
    }
  }, [refreshProducts]);

  const toggleProductActive = useCallback(async (id: number, currentStatus: boolean) => {
    // Optimistic UI
    setProducts(prev => prev.map(p => 
        p.id === id ? { ...p, isActive: !currentStatus } : p
    ));

    try {
        const result = await toggleProductStatusAction(id, !currentStatus);
        if (result.success) {
            toast.success(`Producto ${!currentStatus ? "activado" : "desactivado"}`);
        } else {
            // Rollback
            setProducts(prev => prev.map(p => 
                p.id === id ? { ...p, isActive: currentStatus } : p
            ));
            toast.error(result.error);
        }
    } catch (error) {
        // Rollback
        setProducts(prev => prev.map(p => 
            p.id === id ? { ...p, isActive: currentStatus } : p
        ));
        toast.error("Error de conexión");
    }
  }, []);

  return {
    products,
    loading,
    refreshProducts,
    saveProduct,
    deleteProduct,
    toggleProductActive
  };
};