"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, ShoppingCart, CheckCircle2 } from "lucide-react";
import {
  PopularProduct,
  ProductSize,
  ProductCustomization,
  CustomizationCategory,
  CustomizationOption,
} from "../types/popular-products.type";

interface ProductModalProps {
  product: PopularProduct | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: any) => void;
}

export const ProductModal = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
}: ProductModalProps) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<
    Record<number, CustomizationOption[]>
  >({});

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes.length > 0 ? product.sizes[0] : null);
      setQuantity(1);

      // Inicializar opciones por defecto
      const initialOptions: Record<number, CustomizationOption[]> = {};
      product.customizations.forEach((cust) => {
        const defaultOptions = cust.customizationCategory.options.filter(
          (opt) => opt.isDefault,
        );
        if (defaultOptions.length > 0) {
          initialOptions[cust.customizationCategory.id] = defaultOptions;
        }
      });
      setSelectedOptions(initialOptions);
    }
  }, [product, isOpen]);

  if (!product) return null;

  const basePrice = parseFloat(product.basePrice || "0");
  const sizeModifier = parseFloat(selectedSize?.priceModifier || "0");

  const optionsTotal = Object.values(selectedOptions)
    .flat()
    .reduce((acc, opt) => acc + parseFloat(opt.priceModifier || "0"), 0);

  const unitPrice = basePrice + sizeModifier + optionsTotal;
  const totalPrice = unitPrice * quantity;

  const toggleOption = (
    category: CustomizationCategory,
    option: CustomizationOption,
  ) => {
    setSelectedOptions((prev) => {
      const currentType = category.selectionType;
      const categoryId = category.id;
      const currentSelections = prev[categoryId] || [];

      if (currentType === "single") {
        return { ...prev, [categoryId]: [option] };
      } else {
        const isSelected = currentSelections.find((o) => o.id === option.id);
        let newSelections;
        if (isSelected) {
          newSelections = currentSelections.filter((o) => o.id !== option.id);
        } else {
          if (
            category.maxSelections &&
            currentSelections.length >= category.maxSelections
          ) {
            return prev; // No permitir más selecciones
          }
          newSelections = [...currentSelections, option];
        }
        return { ...prev, [categoryId]: newSelections };
      }
    });
  };

  const handleConfirmAdd = () => {
    const cartItem = {
      productId: product.id,
      name: product.name,
      image: product.image,
      size: selectedSize
        ? { id: selectedSize.size.id, name: selectedSize.size.name }
        : null,
      extras: Object.values(selectedOptions)
        .flat()
        .map((o) => ({
          id: o.id,
          name: o.name,
          priceModifier: o.priceModifier,
        })),
      quantity,
      unitPrice,
      totalPrice,
    };
    onAddToCart(cartItem);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-xl overflow-hidden bg-background border border-border rounded-[3rem] shadow-2xl flex flex-col max-h-[90vh]"
          >
            {/* Header Principal */}
            <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md px-8 py-6 border-b border-border/50 flex justify-between items-center">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary">
                  {product.category?.name}
                </span>
                <h2 className="text-3xl font-black text-foreground capitalize leading-tight font-poppins">
                  {product.name}
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-3 hover:bg-muted/80 rounded-2xl text-primary transition-all active:scale-90"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="p-8 space-y-10">
                {/* Hero Section del Producto */}
                <div className="flex gap-8 items-center bg-spanish/5 p-6 rounded-[2.5rem] border border-spanish/10">
                  <div className="relative w-32 h-32 flex-shrink-0">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover rounded-[2rem] shadow-lg border-2 border-white"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-muted-foreground text-sm leading-relaxed font-medium italic">
                      "
                      {product.description ||
                        "Una experiencia única en cada sorbo."}
                      "
                    </p>
                  </div>
                </div>

                {/* Selección de Tamaños */}
                {product.sizes.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-6 bg-secondary rounded-full" />
                      <h3 className="text-foreground font-black text-sm uppercase tracking-widest">
                        Escoge el Tamaño
                      </h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {product.sizes.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setSelectedSize(item)}
                          className={`group relative py-4 px-5 rounded-[1.5rem] border-2 transition-all duration-300 ${
                            selectedSize?.id === item.id
                              ? "border-secondary bg-secondary/5 text-secondary shadow-md"
                              : "border-border text-muted-foreground hover:border-secondary/30 hover:bg-secondary/5"
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-base capitalize">
                              {item.size.name}
                            </span>
                            {selectedSize?.id === item.id && (
                              <CheckCircle2 className="w-5 h-5 text-secondary" />
                            )}
                          </div>
                          <div className="flex justify-between items-end">
                            <span className="text-[10px] uppercase font-bold opacity-60">
                              {item.size.volume}
                            </span>
                            <span className="text-xs font-black">
                              +S/ {parseFloat(item.priceModifier).toFixed(2)}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Personalizaciones Dinámicas */}
                <div className="space-y-8">
                  {product.customizations &&
                  product.customizations.length > 0 ? (
                    product.customizations.map((cust) => (
                      <div key={cust.id} className="space-y-4">
                        <div className="flex justify-between items-end">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-6 bg-primary rounded-full" />
                              <h3 className="text-foreground font-black text-sm uppercase tracking-widest">
                                {cust.customizationCategory.name}
                              </h3>
                            </div>
                            {cust.customizationCategory.description && (
                              <p className="text-xs text-muted-foreground font-medium">
                                {cust.customizationCategory.description}
                              </p>
                            )}
                          </div>
                          {cust.isRequired && (
                            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                              Obligatorio
                            </span>
                          )}
                        </div>

                        <div className="grid gap-2">
                          {cust.customizationCategory.options.map((option) => {
                            const isSelected = selectedOptions[
                              cust.customizationCategory.id
                            ]?.some((o) => o.id === option.id);
                            const type =
                              cust.customizationCategory.selectionType;

                            return (
                              <button
                                key={option.id}
                                onClick={() =>
                                  toggleOption(
                                    cust.customizationCategory,
                                    option,
                                  )
                                }
                                className={`flex items-center justify-between w-full p-4 rounded-2xl transition-all border-2 ${
                                  isSelected
                                    ? "bg-primary/5 border-primary shadow-sm"
                                    : "border-border/50 hover:border-primary/30 hover:bg-muted/20"
                                }`}
                              >
                                <div className="flex items-center gap-4">
                                  <div
                                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                                      isSelected
                                        ? "bg-primary border-primary"
                                        : "border-border/60 bg-white"
                                    }`}
                                  >
                                    {isSelected && (
                                      <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                      >
                                        {type === "single" ? (
                                          <div className="w-2.5 h-2.5 bg-white rounded-full" />
                                        ) : (
                                          <CheckCircle2 className="w-4 h-4 text-white" />
                                        )}
                                      </motion.div>
                                    )}
                                  </div>
                                  <div className="text-left">
                                    <span
                                      className={`text-sm font-bold block ${isSelected ? "text-primary" : "text-foreground"}`}
                                    >
                                      {option.name}
                                    </span>
                                    {option.description && (
                                      <span className="text-[10px] text-muted-foreground">
                                        {option.description}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`text-xs font-black ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                                  >
                                    {parseFloat(option.priceModifier) > 0
                                      ? `+S/ ${parseFloat(option.priceModifier).toFixed(2)}`
                                      : "Gratis"}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-12 text-center border-4 border-dashed border-muted rounded-[2.5rem] bg-muted/20">
                      <ShoppingCart className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground font-black uppercase tracking-widest italic">
                        Sin extras disponibles para este secreto artesanal
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer de Acción Fijo */}
            <div className="p-8 bg-background border-t border-border/50 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
              <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-secondary uppercase tracking-[0.2em]">
                    Resumen del Pedido
                  </span>
                  <div className="text-5xl font-black text-primary flex items-end font-poppins tracking-tighter">
                    <span className="text-xl mb-2 mr-1">S/</span>
                    {totalPrice.toFixed(2)}
                  </div>
                </div>

                <div className="flex items-center bg-muted/40 rounded-[1.5rem] p-1.5 border border-border">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-12 h-12 flex items-center justify-center text-primary hover:bg-background hover:shadow-sm rounded-[1rem] transition-all"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="w-10 text-center text-xl font-black">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-12 h-12 flex items-center justify-center text-primary hover:bg-background hover:shadow-sm rounded-[1rem] transition-all"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <button
                onClick={handleConfirmAdd}
                className="group relative w-full overflow-hidden bg-primary text-white py-6 rounded-[2rem] font-black text-xl flex items-center justify-center gap-3 shadow-2xl transition-all active:scale-[0.98] hover:shadow-primary/20"
              >
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                <ShoppingCart className="w-6 h-6 relative z-10" />
                <span className="relative z-10">Añadir al Carrito</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
