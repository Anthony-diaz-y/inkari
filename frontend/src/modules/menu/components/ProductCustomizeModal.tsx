"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, Minus, Plus, ShoppingCart, Coffee, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { getProductWithCustomizationForClientAction } from "@/modules/admin/actions/product-customization.actions";
import { useProductCustomizationClient } from "../hooks/useProductCustomizationClient";
import type { ProductWithCustomization } from "@/modules/admin/types/product-customization.types";

interface ProductCustomizeModalProps {
  productId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddToCart: (cartItem: any) => void;
}

export const ProductCustomizeModal = ({
  productId,
  open,
  onOpenChange,
  onAddToCart,
}: ProductCustomizeModalProps) => {
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<ProductWithCustomization | null>(null);

  const {
    selectedSizeId,
    setSelectedSizeId,
    selectedOptions,
    toggleOption,
    quantity,
    incrementQuantity,
    decrementQuantity,
    calculatedPrice,
    canAddToCart,
    reset,
    getCartItemData,
  } = useProductCustomizationClient({ product });

  // Cargar producto cuando se abre el modal
  useEffect(() => {
    if (open && productId) {
      loadProduct();
    } else {
      setProduct(null);
      reset();
    }
  }, [open, productId]);

  const loadProduct = async () => {
    if (!productId) return;

    try {
      setLoading(true);
      const result = await getProductWithCustomizationForClientAction(productId);

      if (result.success && result.data) {
        setProduct(result.data);
      } else {
        toast.error(result.error || "Error al cargar producto");
        onOpenChange(false);
      }
    } catch (e) {
      console.error(e);
      toast.error("Error al cargar producto");
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    const cartItem = getCartItemData();
    if (cartItem) {
      onAddToCart(cartItem);
      toast.success("Producto agregado al carrito");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 bg-[#F5F3EF]">
        {/* ✅ Agregar para accesibilidad */}
        <VisuallyHidden>
          <DialogTitle>{product?.name || "Personalizar producto"}</DialogTitle>
          <DialogDescription>
            Personaliza tu producto seleccionando tamaño y opciones
          </DialogDescription>
        </VisuallyHidden>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#5D4032]" />
          </div>
        ) : !product ? (
          <div className="text-center py-20 text-gray-500">Producto no encontrado</div>
        ) : (
          <>
            {/* Header con imagen */}
            <div className="relative h-64 bg-gradient-to-br from-[#5D4032] to-[#8B6F47]">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onOpenChange(false)}
                className="absolute top-4 right-4 z-10 h-8 w-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-md transition-colors"
              >
                <X className="h-4 w-4" />
              </Button>

              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Coffee className="w-20 h-20 text-white/50" />
                </div>
              )}

              {product.category && (
                <Badge className="absolute bottom-4 left-4 bg-white text-[#5D4032]">
                  {product.category.name}
                </Badge>
              )}
            </div>

            {/* Contenido */}
            <div className="p-6 space-y-6">
              {/* Nombre y descripción */}
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
                {product.description && (
                  <p className="text-sm text-gray-600 mt-2">{product.description}</p>
                )}
              </div>

              {/* Tamaños */}
              {product.sizes.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Coffee className="w-5 h-5" />
                    Selecciona tu tamaño
                  </h3>
                  
                  {/* ✅ RadioGroup correctamente implementado */}
                  <RadioGroup
                    value={selectedSizeId?.toString() || ""}
                    onValueChange={(val) => setSelectedSizeId(Number(val))}
                  >
                    <div className="space-y-2">
                      {product.sizes.map((size) => (
                        <div
                          key={size.id}
                          className={`flex items-center justify-between p-3 rounded-lg border-2 transition-colors cursor-pointer ${
                            selectedSizeId === size.id
                              ? "border-[#5D4032] bg-[#5D4032]/5"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                          onClick={() => setSelectedSizeId(size.id)}
                        >
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value={size.id.toString()} id={`size-${size.id}`} />
                            <Label htmlFor={`size-${size.id}`} className="cursor-pointer">
                              <span className="font-medium text-gray-900">{size.name}</span>
                              {size.volume && (
                                <span className="text-sm text-gray-500 ml-2">({size.volume})</span>
                              )}
                            </Label>
                          </div>
                          <span className="text-sm font-semibold text-[#5D4032]">
                            {size.displayPrice}
                          </span>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                </div>
              )}

              {/* Opciones de personalización */}
              {product.customizations.length > 0 ? (
                product.customizations.map((cust) => (
                  <div key={cust.id} className="space-y-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {cust.category.name}
                        {cust.category.isRequired && (
                          <span className="text-red-500 text-sm ml-2">(Obligatorio)</span>
                        )}
                      </h3>
                      {cust.category.description && (
                        <p className="text-sm text-gray-600 mt-1">{cust.category.description}</p>
                      )}
                      {cust.category.selectionType === "multiple" &&
                        cust.category.maxSelections && (
                          <p className="text-xs text-gray-500 mt-1">
                            Máximo: {cust.category.maxSelections} opciones
                          </p>
                        )}
                    </div>

                    {/* ✅ Si es single, usar RadioGroup */}
                    {cust.category.selectionType === "single" ? (
                      <RadioGroup
                        value={(selectedOptions[cust.id]?.[0] || "").toString()}
                        onValueChange={(val) =>
                          toggleOption(
                            cust.id,
                            Number(val),
                            cust.category.selectionType,
                            cust.category.maxSelections
                          )
                        }
                      >
                        <div className="space-y-2">
                          {cust.options.map((option) => {
                            const isSelected = (selectedOptions[cust.id] || []).includes(option.id);
                            return (
                              <div
                                key={option.id}
                                className={`flex items-center justify-between p-3 rounded-lg border-2 transition-colors cursor-pointer ${
                                  isSelected
                                    ? "border-[#5D4032] bg-[#5D4032]/5"
                                    : "border-gray-200 hover:border-gray-300"
                                }`}
                                onClick={() =>
                                  toggleOption(
                                    cust.id,
                                    option.id,
                                    cust.category.selectionType,
                                    cust.category.maxSelections
                                  )
                                }
                              >
                                <div className="flex items-center gap-3 flex-1">
                                  <RadioGroupItem
                                    value={option.id.toString()}
                                    id={`option-${option.id}`}
                                  />
                                  <Label htmlFor={`option-${option.id}`} className="cursor-pointer flex-1">
                                    <span className="font-medium text-gray-900">{option.name}</span>
                                    {option.description && (
                                      <p className="text-xs text-gray-500 mt-1">{option.description}</p>
                                    )}
                                  </Label>
                                </div>
                                <span className="text-sm font-semibold text-[#5D4032]">
                                  {option.displayPrice}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </RadioGroup>
                    ) : (
                      // ✅ Si es multiple, usar Checkbox
                      <div className="space-y-2">
                        {cust.options.map((option) => {
                          const isSelected = (selectedOptions[cust.id] || []).includes(option.id);
                          return (
                            <div
                              key={option.id}
                              className={`flex items-center justify-between p-3 rounded-lg border-2 transition-colors cursor-pointer ${
                                isSelected
                                  ? "border-[#5D4032] bg-[#5D4032]/5"
                                  : "border-gray-200 hover:border-gray-300"
                              }`}
                              onClick={() =>
                                toggleOption(
                                  cust.id,
                                  option.id,
                                  cust.category.selectionType,
                                  cust.category.maxSelections
                                )
                              }
                            >
                              <div className="flex items-center gap-3 flex-1">
                                <Checkbox
                                  checked={isSelected}
                                  onCheckedChange={() =>
                                    toggleOption(
                                      cust.id,
                                      option.id,
                                      cust.category.selectionType,
                                      cust.category.maxSelections
                                    )
                                  }
                                  id={`option-${option.id}`}
                                />
                                <Label htmlFor={`option-${option.id}`} className="cursor-pointer flex-1">
                                  <span className="font-medium text-gray-900">{option.name}</span>
                                  {option.description && (
                                    <p className="text-xs text-gray-500 mt-1">{option.description}</p>
                                  )}
                                </Label>
                              </div>
                              <span className="text-sm font-semibold text-[#5D4032]">
                                {option.displayPrice}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">
                  Sin extras disponibles para este producto
                </p>
              )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 space-y-4">
              {/* Cantidad */}
              <div className="flex items-center justify-center gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={decrementQuantity}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                <Button variant="outline" size="icon" onClick={incrementQuantity}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Precio y botón */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Total</span>
                  <span className="text-2xl font-bold text-[#5D4032]">
                    S/ {calculatedPrice.toFixed(2)}
                  </span>
                </div>
                <Button
                  onClick={handleAddToCart}
                  disabled={!canAddToCart}
                  className="w-full bg-[#5D4032] hover:bg-[#4a3328] text-white"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Añadir al Carrito
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
