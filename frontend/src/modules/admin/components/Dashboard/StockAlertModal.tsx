'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Package, X, ArrowRight, Coffee } from 'lucide-react';

const cn = (...inputs: (string | boolean | undefined | null)[]) => {
  return inputs.filter(Boolean).join(' ');
};


const CustomButton = ({ className, variant, children, ...props }: any) => {
  const variants: any = {
    primary: "bg-[#B76B39] text-white hover:bg-[#96562d] shadow-md shadow-[#B76B39]/20",
    outline: "border-2 border-[#EADCCF] bg-white hover:bg-[#FAF3EE] text-[#8C5A3C]",
    secondary: "bg-[#8C5A3C] text-[#FDF8F4] hover:bg-[#6F4632] shadow-md",
  };
  const cls = variants[variant] || variants.primary;
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-2xl text-sm font-bold transition-all active:scale-95 disabled:opacity-50 h-12 px-6 py-2 tracking-tight",
        cls,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

interface LowStockProduct {
  id: number;
  name: string;
  stock: number;
  category: {
    id: number;
    name: string;
  };
}

interface StockAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: LowStockProduct[];
}

export const StockAlertModal = ({ isOpen, onClose, products }: StockAlertModalProps) => {
  console.log('[StockAlertModal] Renderizando Modal:', { isOpen, items: products?.length });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          {/* Overlay suave con desenfoque cálido */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#4A2C2A]/40 backdrop-blur-md"
          />

          {/* Contenedor del Modal con estilo Inkari */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl bg-[#FDF8F4] rounded-[2.5rem] shadow-2xl border border-[#EADCCF] overflow-hidden"
          >
            
            <div className="bg-[#FAF3EE] p-8 border-b border-[#EADCCF] flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white rounded-2xl shadow-sm border border-[#EADCCF] animate-pulse">
                  <AlertTriangle className="size-6 text-[#B76B39]" />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight text-[#4A2C2A]">Alerta de Inventario</h2>
                  <div className="flex items-center gap-1.5">
                    
                    <p className="text-[10px] text-[#8C5A3C] uppercase tracking-[0.2em] font-bold">Café Inkari</p>
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="p-2.5 bg-white hover:bg-[#F5E6DA] text-[#8C5A3C] rounded-full transition-all border border-[#EADCCF]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-8">
              <div className="flex items-center gap-2 mb-6">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#EADCCF]" />
                <p className="text-sm font-medium text-[#8C5A3C] px-2 text-center">
                  Se han detectado <span className="font-bold text-[#B76B39]">{products.length} productos</span> con poco o sin stock.
                </p>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#EADCCF]" />
              </div>

              {/* Lista de productos */}
              <div className="max-h-[320px] overflow-y-auto pr-2 custom-sidebar-scroll">
                <div className="space-y-3">
                  {products.map((product) => (
                    <div 
                      key={product.id} 
                      className="group flex items-center justify-between p-4 bg-white hover:bg-[#FAF3EE] border border-[#EADCCF] rounded-2xl transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-4">
                        <div className="size-11 flex items-center justify-center bg-[#FAF3EE] group-hover:bg-white rounded-xl border border-[#EADCCF] transition-colors">
                          <Package className="size-5 text-[#B76B39]" />
                        </div>
                        <div>
                          <h4 className="font-bold text-[#4A2C2A] text-sm leading-tight">{product.name}</h4>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#A08471]">
                            {product.category?.name || 'General'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "px-4 py-1.5 rounded-xl text-xs font-black border flex flex-col items-center min-w-[70px]",
                          product.stock === 0 
                            ? "bg-red-50 text-red-600 border-red-100" 
                            : "bg-[#FDF8F4] text-[#B76B39] border-[#EADCCF]"
                        )}>
                          <span className="text-[10px] leading-none opacity-60 mb-0.5 font-bold uppercase">Stock</span>
                          <span>{product.stock} und.</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Acciones */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <CustomButton 
                  variant="outline" 
                  onClick={onClose} 
                  className="flex-1"
                >
                  Cerrar Aviso
                </CustomButton>
                <a href="/admin/productos" className="flex-[1.5]" onClick={onClose}>
                  <CustomButton 
                    variant="primary"
                    className="w-full gap-2 group"
                  >
                    GESTIONAR INVENTARIO
                    <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                  </CustomButton>
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default StockAlertModal;