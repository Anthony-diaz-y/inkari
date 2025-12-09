import { useState, useCallback } from "react";
import { toast } from "sonner";
import { Product } from "../../types/product.types";
import { initialProducts } from "../../adapters/product.adapter";
import { generateProductId } from "../../utils/product.utils";

export const useProducts = (initialData: Product[] = initialProducts) => {
  const [products, setProducts] = useState<Product[]>(initialData);

  const addProduct = useCallback((newProduct: Omit<Product, "id">) => {
    const product: Product = {
      ...newProduct,
      id: generateProductId(),
    };
    setProducts((prev) => [product, ...prev]);
    toast.success("Producto agregado exitosamente");
  }, []);

  const updateProduct = useCallback((updatedProduct: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
    toast.success("Producto actualizado exitosamente");
  }, []);

  const deleteProduct = useCallback((productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    toast.success("Producto eliminado exitosamente");
  }, []);

  const toggleProductActive = useCallback((productId: string) => {
    let shouldShowToast = false;
    let newIsActive = false;
    
    setProducts((prev) => {
      const product = prev.find((p) => p.id === productId);
      if (product) {
        newIsActive = !product.isActive;
        shouldShowToast = true;
        return prev.map((p) =>
          p.id === productId ? { ...p, isActive: newIsActive } : p
        );
      }
      return prev;
    });
    
    // Mostrar el toast fuera del updater para evitar duplicados en StrictMode
    if (shouldShowToast) {
      toast.success(
        `Producto ${newIsActive ? "activado" : "desactivado"} exitosamente`
      );
    }
  }, []);

  const saveProduct = useCallback(
    (product: Product | Omit<Product, "id">) => {
      if ("id" in product) {
        updateProduct(product);
      } else {
        addProduct(product);
      }
    },
    [addProduct, updateProduct]
  );

  return {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductActive,
    saveProduct,
    setProducts,
  };
};

