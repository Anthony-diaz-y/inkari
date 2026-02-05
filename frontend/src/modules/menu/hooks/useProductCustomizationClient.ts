"use client";

import { useState, useMemo, useCallback } from "react";
import type { ProductWithCustomization } from "@/modules/admin/types/product-customization.types";

interface UseProductCustomizationClientProps {
  product: ProductWithCustomization | null;
}

export const useProductCustomizationClient = ({ product }: UseProductCustomizationClientProps) => {
  const [selectedSizeId, setSelectedSizeId] = useState<number | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number[]>>({});
  const [quantity, setQuantity] = useState(1);

  // Calcular precio total en tiempo real
  const calculatedPrice = useMemo(() => {
    if (!product) return 0;

    let total = Number(product.basePrice) || 0;

    // Agregar precio del tamaño seleccionado
    if (selectedSizeId) {
      const size = product.sizes.find((s) => s.id === selectedSizeId);
      if (size) {
        total += Number(size.priceModifier) || 0;
      }
    }

    // Agregar precios de opciones seleccionadas
    Object.values(selectedOptions)
      .flat()
      .forEach((optionId) => {
        product.customizations.forEach((cust) => {
          const option = cust.options.find((opt) => opt.id === optionId);
          if (option) {
            total += Number(option.priceModifier) || 0;
          }
        });
      });

    return total * quantity;
  }, [product, selectedSizeId, selectedOptions, quantity]);

  // Toggle opción (para checkboxes/multiple o radio/single)
  const toggleOption = useCallback(
    (customizationId: number, optionId: number, selectionType: string, maxSelections?: number) => {
      setSelectedOptions((prev) => {
        const current = prev[customizationId] || [];

        if (selectionType === "single") {
          // Radio: solo una opción
          return { ...prev, [customizationId]: [optionId] };
        } else {
          // Checkbox: múltiples opciones
          if (current.includes(optionId)) {
            // Deseleccionar
            return { ...prev, [customizationId]: current.filter((id) => id !== optionId) };
          } else {
            // Verificar límite máximo
            if (maxSelections && current.length >= maxSelections) {
              return prev; // Ya llegó al máximo, no agregar más
            }
            // Agregar
            return { ...prev, [customizationId]: [...current, optionId] };
          }
        }
      });
    },
    []
  );

  // Validar si se puede agregar al carrito
  const canAddToCart = useMemo(() => {
    if (!product) return false;

    // Si tiene tamaños, debe seleccionar uno
    if (product.sizes.length > 0 && !selectedSizeId) {
      return false;
    }

    // Validar categorías requeridas
    for (const cust of product.customizations) {
      if (cust.category.isRequired) {
        const selected = selectedOptions[cust.id] || [];
        const minSelections = cust.category.minSelections || 1;
        if (selected.length < minSelections) {
          return false;
        }
      }
    }

    return quantity > 0;
  }, [product, selectedSizeId, selectedOptions, quantity]);

  // Incrementar cantidad
  const incrementQuantity = useCallback(() => {
    setQuantity((prev) => prev + 1);
  }, []);

  // Decrementar cantidad
  const decrementQuantity = useCallback(() => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  }, []);

  // Reset (al cerrar modal)
  const reset = useCallback(() => {
    setSelectedSizeId(null);
    setSelectedOptions({});
    setQuantity(1);
  }, []);

  // Obtener resumen de selecciones (para mostrar en el carrito)
  const getCartItemData = useCallback(() => {
    if (!product) return null;

    const selectedSize = selectedSizeId
      ? product.sizes.find((s) => s.id === selectedSizeId)
      : undefined;

    const customizations = product.customizations
      .map((cust) => {
        const selectedOptionIds = selectedOptions[cust.id] || [];
        const options = selectedOptionIds
          .map((optId) => {
            const opt = cust.options.find((o) => o.id === optId);
            return opt
              ? {
                  optionId: opt.id,
                  optionName: opt.name,
                  priceModifier: opt.priceModifier,
                }
              : null;
          })
          .filter(Boolean) as { optionId: number; optionName: string; priceModifier: number }[];

        return options.length > 0
          ? {
              categoryId: cust.category.id,
              categoryName: cust.category.name,
              options,
            }
          : null;
      })
      .filter(Boolean) as any[];

    return {
      productId: product.id,
      productName: product.name,
      basePrice: product.basePrice,
      quantity,
      image: product.image,
      selectedSize: selectedSize
        ? {
            sizeId: selectedSize.sizeId,
            sizeName: selectedSize.name,
            priceModifier: selectedSize.priceModifier,
          }
        : undefined,
      customizations,
      totalPrice: calculatedPrice / quantity, // Precio unitario con modificadores
    };
  }, [product, selectedSizeId, selectedOptions, quantity, calculatedPrice]);

  return {
    selectedSizeId,
    setSelectedSizeId,
    selectedOptions,
    toggleOption,
    quantity,
    setQuantity,
    incrementQuantity,
    decrementQuantity,
    calculatedPrice,
    canAddToCart,
    reset,
    getCartItemData,
  };
};
