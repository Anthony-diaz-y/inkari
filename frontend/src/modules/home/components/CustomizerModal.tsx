"use client";

import { useState } from "react";
import {
  PopularProduct,
  ProductSize,
  CustomizationOption,
  CustomizationCategory,
} from "../types/popular-products.type";

export function CustomizerModal({ product }: { product: PopularProduct }) {
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(
    product.sizes.length > 0 ? product.sizes[0] : null,
  );

  const [selectedOptions, setSelectedOptions] = useState<CustomizationOption[]>(
    [],
  );

  const handleOptionToggle = (
    category: CustomizationCategory,
    option: CustomizationOption,
  ) => {
    const isMultiple = category.selectionType === "multiple";

    if (isMultiple) {
      setSelectedOptions((prev) =>
        prev.find((o) => o.id === option.id)
          ? prev.filter((o) => o.id !== option.id)
          : [...prev, option],
      );
    } else {
      const otherCategoryOptionIds = category.options.map((opt) => opt.id);
      setSelectedOptions((prev) => [
        ...prev.filter((o) => !otherCategoryOptionIds.includes(o.id)),
        option,
      ]);
    }
  };

  const calculateTotal = () => {
    const base = parseFloat(product.basePrice || "0");
    const sizeExtra = parseFloat(selectedSize?.priceModifier || "0");

    const optionsExtra = selectedOptions.reduce(
      (acc, opt) => acc + parseFloat(opt.priceModifier || "0"),
      0,
    );

    return (base + sizeExtra + optionsExtra).toFixed(2);
  };

  return (
    <div className="space-y-6 p-4 bg-white rounded-3xl">
      {/* SECCIÓN DE TAMAÑOS */}
      {product.sizes.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Tamaño
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {product.sizes.map((size) => (
              <button
                key={size.id}
                onClick={() => setSelectedSize(size)}
                className={`p-3 rounded-xl border-2 transition-all text-sm font-bold ${
                  selectedSize?.id === size.id
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border hover:border-muted"
                }`}
              >
                {size.size.name}{" "}
                <span className="text-xs opacity-60">
                  (+S/ {size.priceModifier})
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SECCIÓN DE PERSONALIZACIONES DINÁMICAS */}
      {product.customizations.map((cust) => (
        <div key={cust.customizationCategory.id} className="space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              {cust.customizationCategory.name}
            </h4>
            {!cust.isRequired && (
              <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full uppercase">
                Opcional
              </span>
            )}
          </div>

          <div className="space-y-2">
            {cust.customizationCategory.options.map((opt) => {
              const isChecked = selectedOptions.some((o) => o.id === opt.id);
              return (
                <label
                  key={opt.id}
                  className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                    isChecked
                      ? "border-primary/50 bg-primary/5"
                      : "border-transparent bg-muted/30"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type={
                        cust.customizationCategory.selectionType === "multiple"
                          ? "checkbox"
                          : "radio"
                      }
                      name={`category-${cust.customizationCategory.id}`}
                      checked={isChecked}
                      onChange={() =>
                        handleOptionToggle(cust.customizationCategory, opt)
                      }
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-sm font-medium">{opt.name}</span>
                  </div>
                  <span className="text-xs font-bold text-primary">
                    +S/ {opt.priceModifier}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      ))}

      <div className="pt-4 border-t border-dashed flex justify-between items-center">
        <span className="font-bold text-muted-foreground">Total Estimado</span>
        <h3 className="text-2xl font-black text-primary">
          S/ {calculateTotal()}
        </h3>
      </div>
    </div>
  );
}
