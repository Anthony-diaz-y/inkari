'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { StockAlertModal } from '../components/Dashboard/StockAlertModal';

export const StockAlertContainer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const pathname = usePathname();

  useEffect(() => {
    const fetchLowStock = async () => {
      /**
       * RESTRICCIÓN DE RUTA:
       
       */
      if (pathname !== '/admin/dashboard') {
       
        return;
      }

      try {
        const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/admin/products/inventory/low-stock`;
        
        console.log('[StockAlertContainer] Detectada ruta Dashboard. Validando inventario...');

        const response = await fetch(apiUrl, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const data = await response.json();
          const lowStockArray = data.products || (Array.isArray(data) ? data : []);

          if (lowStockArray.length > 0) {
            setProducts(lowStockArray);
            setIsOpen(true);
          }
        }
      } catch (error) {
        console.error('[StockAlertContainer] Error al validar stock:', error);
      }
    };

    // Pequeño delay para permitir que el dashboard cargue visualmente primero
    const timer = setTimeout(fetchLowStock, 1500);
    
    return () => clearTimeout(timer);
    
    // El efecto se vuelve a disparar cada vez que el pathname cambia
  }, [pathname]);

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <StockAlertModal 
      isOpen={isOpen} 
      onClose={handleClose} 
      products={products} 
    />
  );
};