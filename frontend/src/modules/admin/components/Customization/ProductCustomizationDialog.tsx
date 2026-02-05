"use client";

import { useEffect, useMemo, useState } from "react";
import { Coffee, Settings } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import { useProductCustomization } from "../../hooks/Customization/useProductCustomization";
import { useCustomizableProducts } from "../../hooks/Customization/useCustomizableProducts";
import type { CustomizableProduct } from "../../types/product-customization.types";

interface ProductCustomizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: CustomizableProduct | null;
  onSaved?: () => void;
}

export function ProductCustomizationDialog({
  open,
  onOpenChange,
  product,
  onSaved,
}: ProductCustomizationDialogProps) {
  // Buscador de producto (solo si estamos creando)
  const [searchProduct, setSearchProduct] = useState("");
  const { products: searchResults } = useCustomizableProducts();

  const [selectedProduct, setSelectedProduct] = useState<CustomizableProduct | null>(null);

  // Hook principal (carga sizes + categorías + asignaciones)
  const {
    loading,
    saving,
    allSizes,
    allCategories,
    selectedSizeIds,
    selectedCategoryIds,
    toggleSize,
    toggleCategory,
    save,
  } = useProductCustomization({
    productId: product?.id ?? selectedProduct?.id,
    open,
  });

  // Si venimos de "editar", precargar el producto
  useEffect(() => {
    if (product) {
      setSelectedProduct(product);
    } else {
      setSelectedProduct(null);
      setSearchProduct("");
    }
  }, [product, open]);

  // Filtrar productos por búsqueda (solo si estamos creando)
  const filteredProducts = useMemo(() => {
    if (!searchProduct.trim()) return [];
    return searchResults.filter((p) =>
      p.name.toLowerCase().includes(searchProduct.toLowerCase())
    );
  }, [searchProduct, searchResults]);

  const handleSave = async () => {
    if (!selectedProduct) {
      return;
    }

    const ok = await save(selectedProduct.id);
    if (ok) {
      onOpenChange(false);
      onSaved?.();
    }
  };

  const productName = selectedProduct?.name || "Selecciona un producto...";
  const totalSelected = selectedSizeIds.size + selectedCategoryIds.size;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {product ? "Editar Personalización" : "Nueva Personalización de Producto"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Selector de producto (solo si estamos creando) */}
          {!product && (
            <div>
              <label className="text-sm font-medium mb-2 block">Seleccionar Producto</label>
              <Input
                placeholder="Buscar producto por nombre..."
                value={searchProduct}
                onChange={(e) => setSearchProduct(e.target.value)}
              />

              {filteredProducts.length > 0 && (
                <div className="mt-2 border rounded-md max-h-40 overflow-y-auto bg-white">
                  {filteredProducts.slice(0, 10).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedProduct(p);
                        setSearchProduct("");
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm border-b last:border-0"
                    >
                      {p.name} - S/ {p.price ?? "0.00"}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Producto seleccionado */}
          <div className="p-4 bg-gray-50 rounded-md border">
            <p className="text-sm text-muted-foreground">Producto Seleccionado</p>
            <p className="font-semibold text-lg flex items-center gap-2">
              <Coffee className="h-5 w-5 text-primary" />
              {productName}
              {selectedProduct?.price && (
                <span className="text-sm text-muted-foreground">
                  (Precio Base: S/ {selectedProduct.price})
                </span>
              )}
            </p>
          </div>

          {loading ? (
            <p className="text-center text-muted-foreground py-8">Cargando opciones...</p>
          ) : (
            <>
              {/* Tamaños Disponibles */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Coffee className="h-5 w-5" />
                  Tamaños Disponibles
                </h3>

                {allSizes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No hay tamaños disponibles</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {allSizes.map((size) => (
                      <label
                        key={size.id}
                        className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition ${
                          selectedSizeIds.has(size.id)
                            ? "border-orange-500 bg-orange-50"
                            : "border-gray-200 bg-white hover:border-gray-300"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedSizeIds.has(size.id)}
                          onChange={() => toggleSize(size.id)}
                          className="h-4 w-4"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{size.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {size.volume || "Sin volumen"} •{" "}
                            {Number(size.basePriceModifier ?? 0) > 0
                              ? `+S/ ${Number(size.basePriceModifier).toFixed(2)}`
                              : "Base"}
                          </p>
                        </div>
                        <Coffee className="h-5 w-5 text-orange-600" />
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Categorías de Opciones de Personalización */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Categorías de Opciones de Personalización
                </h3>

                {allCategories.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No hay categorías de personalización disponibles
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {allCategories.map((cat) => (
                      <label
                        key={cat.id}
                        className={`flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition ${
                          selectedCategoryIds.has(cat.id)
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 bg-white hover:border-gray-300"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedCategoryIds.has(cat.id)}
                          onChange={() => toggleCategory(cat.id)}
                          className="h-4 w-4"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{cat.name}</p>
                          {cat.description && (
                            <p className="text-xs text-muted-foreground">{cat.description}</p>
                          )}
                        </div>
                        <Settings className="h-5 w-5 text-blue-600" />
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Resumen */}
              <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                <p className="text-sm font-medium text-green-800 mb-1">
                  ✓ Resumen de Configuración
                </p>
                <p className="text-sm text-green-700">
                  Has seleccionado {selectedSizeIds.size} tamaño(s) y {selectedCategoryIds.size}{" "}
                  categoría(s) de opciones. Los clientes podrán personalizar este producto con todas
                  las combinaciones disponibles.
                </p>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={!selectedProduct || saving || totalSelected === 0}
          >
            {saving ? "Guardando..." : product ? "Guardar Cambios" : "Crear Personalización"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
