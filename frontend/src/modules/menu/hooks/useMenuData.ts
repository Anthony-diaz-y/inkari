'use client';
import { useState, useEffect } from 'react';
import { menuService } from '../services/menuService';
import { Category, Product } from '../types/menu';

/**
 * Custom hook que maneja toda la lógica de estado y peticiones de datos del menú
 * Retorna: categorías, productos, estados de carga/error y funciones para filtrar
 */
export function useMenuData() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Carga inicial de categorías y productos al montar el componente
   */
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Ejecutar ambas peticiones en paralelo para mejor rendimiento
      const [categoriesData, productsData] = await Promise.all([
        menuService.getCategories(),
        menuService.getProducts()
      ]);
      
      setCategories(categoriesData);
      setProducts(productsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar datos');
      console.error('Error en loadInitialData:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filtra productos por categoría
   * Si categoryId es null, muestra todos los productos
   */
  const filterByCategory = async (categoryId: number | null) => {
    try {
      setSelectedCategory(categoryId);
      setLoading(true);
      
      const productsData = categoryId 
        ? await menuService.getProducts(categoryId)
        : await menuService.getProducts();
      
      setProducts(productsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al filtrar productos');
      console.error('Error en filterByCategory:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Agrupa productos por categoría para mostrarlos en secciones
   */
  const getProductsByCategory = () => {
    return categories.map(category => ({
      category,
      products: products.filter(product => product.categoryId === category.id)
    }));
  };

  return {
    categories,
    products,
    selectedCategory,
    loading,
    error,
    filterByCategory,
    getProductsByCategory,
    refreshData: loadInitialData
  };
}
