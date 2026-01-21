// Servicio encargado de realizar todas las peticiones HTTP relacionadas con el menú
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export const menuService = {
  /**
   * Obtiene todas las categorías activas desde el backend
   * Endpoint: GET /api/client/categories
   */
  getCategories: async () => {
    const response = await fetch(`${API_URL}/client/categories`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Error al cargar categorías');
    }
    
    return response.json();
  },

  /**
   * Obtiene productos activos, opcionalmente filtrados por categoría
   * Endpoint: GET /api/client/products?categoryId={id}
   * @param categoryId - ID de la categoría (opcional)
   */
  getProducts: async (categoryId?: number | string) => {
    const url = categoryId 
      ? `${API_URL}/client/products?categoryId=${categoryId}`
      : `${API_URL}/client/products`;
    
    const response = await fetch(url, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Error al cargar productos');
    }
    
    return response.json();
  },

  /**
   * Obtiene el detalle completo de un producto incluyendo personalizaciones
   * Endpoint: GET /api/client/products/:id
   * @param productId - ID del producto
   */
  getProductById: async (productId: number | string) => {
    const response = await fetch(`${API_URL}/client/products/${productId}`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Error al cargar detalle del producto');
    }
    
    return response.json();
  },

  /**
   * Obtiene los productos más vendidos
   * Endpoint: GET /api/client/products/popular
   */
  getPopularProducts: async () => {
    const response = await fetch(`${API_URL}/client/products/popular`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Error al cargar productos populares');
    }
    
    return response.json();
  }
};
