'use client';

import React, { useEffect, useState } from 'react';
import { StockAlertModal } from '../components/Dashboard/StockAlertModal';

export const StockAlertContainer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchLowStock = async () => {
      try {
        const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/admin/products/inventory/low-stock`;
        
        /**
         * 
         * Se usa una combinación del token o identificador de sesión para la llave.
         * Si el usuario cierra sesión y vuelve a entrar, las cookies/tokens cambian,
         * lo que nos permite diferenciar una "nueva entrada".
         * no funcina muy bien pero algo es algo
         */
        const sessionIdentifier = document.cookie.split('; ').find(row => row.startsWith('connect.sid'))?.split('=')[1] || 'default';
        const sessionKey = `inkari_stock_alert_seen_${sessionIdentifier.slice(-10)}`;
        
        const alreadyShown = sessionStorage.getItem(sessionKey);
        if (alreadyShown === 'true') return;

        const response = await fetch(apiUrl, {
          method: 'GET',
          credentials: 'include', // Importante para enviar la sesión actual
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
            // Marcamos como visto para ESTA identificación de sesión específica
            sessionStorage.setItem(sessionKey, 'true');
          }
        }
      } catch (error) {
        console.error('[StockAlertContainer] Error al validar stock:', error);
      }
    };

    const timer = setTimeout(fetchLowStock, 1500);
    return () => clearTimeout(timer);
  }, []);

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