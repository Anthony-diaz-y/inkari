/**
 * Formatea un precio (que puede venir como string o number) a formato de moneda peruana
 * @param price - Precio a formatear
 * @returns Precio formateado como "S/ XX.XX"
 */
export const formatPrice = (price: string | number): string => {
  const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
  
  if (isNaN(numericPrice)) {
    return 'S/ 0.00';
  }
  
  return `S/ ${numericPrice.toFixed(2)}`;
};

/**
 * Convierte un valor string o number a number de forma segura
 * @param value - Valor a convertir
 * @returns Número o 0 si no es válido
 */
export const toNumber = (value: string | number | undefined | null): number => {
  if (value === undefined || value === null) return 0;
  
  const num = typeof value === 'string' ? parseFloat(value) : value;
  
  return isNaN(num) ? 0 : num;
};
