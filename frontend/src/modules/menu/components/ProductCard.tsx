'use client';

import { Product } from '../types/menu';
import { formatPrice } from '../utils/formatters';

interface ProductCardProps {
  product: Product;
}

/**
 * Card de producto con diseño inspirado en Starbucks
 * Muestra imagen circular, nombre, descripción y precio
 */
export default function ProductCard({ product }: ProductCardProps) {
  const handleClick = () => {
    console.log('Ver detalle de:', product.id);
  };

  return (
    <article 
      onClick={handleClick}
      className="
        group cursor-pointer
        bg-white rounded-2xl overflow-hidden
        border border-gray-200 hover:border-[#6F4E37]
        hover:shadow-xl transition-all duration-300
        p-6 flex flex-col items-center text-center
      "
    >
      {/* Imagen circular con hover effect */}
      <div className="relative mb-4">
        <div className="
          w-32 h-32 rounded-full overflow-hidden
          bg-[#3d2010] p-1
          group-hover:scale-105 transition-transform duration-300
        ">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover rounded-full"
            onError={(e) => {
              e.currentTarget.src = '/placeholder-product.jpg';
            }}
          />
        </div>

        {/* Badge de stock */}
        {product.stock < 10 && product.stock > 0 && (
          <span className="
            absolute -top-1 -right-1
            bg-yellow-500 text-white text-xs font-bold
            px-2 py-1 rounded-full shadow-md
          ">
            Últimas
          </span>
        )}
        
        {product.stock === 0 && (
          <span className="
            absolute -top-1 -right-1
            bg-red-500 text-white text-xs font-bold
            px-2 py-1 rounded-full shadow-md
          ">
            Agotado
          </span>
        )}
      </div>

      {/* Información del producto */}
      <div className="flex-1 w-full">
        <h3 className="
          font-bold text-lg text-[#1E3932] mb-2
          group-hover:text-[#6F4E37] transition-colors
          line-clamp-2
        ">
          {product.name}
        </h3>
        
        {product.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2 min-h-[40px]">
            {product.description}
          </p>
        )}
      </div>

      {/* Footer con precio y badge */}
      <div className="w-full pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <span className="text-[#6F4E37] font-bold text-lg">
            {formatPrice(product.basePrice)}
          </span>
          
          <span className="
            text-xs font-medium text-gray-600 
            bg-gray-100 px-3 py-1 rounded-full
          ">
            {product.category.name}
          </span>
        </div>
      </div>
    </article>
  );
}
