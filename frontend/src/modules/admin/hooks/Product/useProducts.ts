import { useState, useEffect } from "react";
import { Product } from "../../types/product.types";
import { 
  getProductsAction, 
  createProductAction, 
  updateProductAction, 
  deleteProductAction 
} from "../../actions/product.actions";

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await getProductsAction();
      setProducts(data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al cargar productos";
      setError(message);
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };

  const saveProduct = async (product: Partial<Product> & { image?: string | File; price?: number }): Promise<void> => {
    try {
      const productData = {
        name: product.name,
        description: product.description,
        price: product.price || product.basePrice,
        stock: product.stock,
        category: product.categoryId,
        image: product.image,
        isActive: product.isActive ?? true,
        isFeatured: product.isFeatured ?? false
      };

      let result;
      if (product.id) {
        result = await updateProductAction(product.id, productData);
      } else {
        result = await createProductAction(productData);
      }

      if (!result.success) {
        throw new Error(result.error || 'Error al guardar producto');
      }

      await fetchProducts();
    } catch (err) {
      console.error("Error saving product:", err);
      throw err;
    }
  };

  const deleteProduct = async (id: number): Promise<void> => {
    try {
      const result = await deleteProductAction(id);
      
      if (!result.success) {
        throw new Error(result.error || 'Error al eliminar producto');
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Error deleting product:", err);
      throw err;
    }
  };

  const toggleProductActive = async (id: number): Promise<void> => {
    try {
      const product = products.find((p) => p.id === id);
      if (!product) throw new Error("Producto no encontrado");

      const productData = {
        name: product.name,
        description: product.description,
        basePrice: product.basePrice,
        stock: product.stock,
        categoryId: product.categoryId,
        image: product.image,
        isActive: !product.isActive
      };

      const result = await updateProductAction(id, productData);

      if (!result.success) {
        throw new Error(result.error || 'Error al cambiar estado');
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
      );
    } catch (err) {
      console.error("Error toggling product active:", err);
      throw err;
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return {
    products,
    loading,
    error,
    saveProduct,
    deleteProduct,
    toggleProductActive,
    refetch: fetchProducts,
  };
};
