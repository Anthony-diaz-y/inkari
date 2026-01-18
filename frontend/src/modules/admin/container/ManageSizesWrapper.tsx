"use client";

import { useState } from "react";
import { useProducts } from "../hooks/Product/useProducts";
import { ProductSizesContainer } from "../container/ProductSizesContainer";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";

export const ManageSizesWrapper = () => {
    // 1. Necesitamos cargar los productos para que el admin elija de cuál gestionar tamaños
    const { products, loading } = useProducts();
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

    // Si hay un producto seleccionado, mostramos la interfaz de tamaños
    if (selectedProductId) {
        const product = products.find(p => p.id.toString() === selectedProductId);

        return (
            <div className="space-y-6">
                <Button
                    variant="ghost"
                    onClick={() => setSelectedProductId(null)}
                    className="mb-2 pl-0 hover:bg-transparent hover:text-primary"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" /> Volver a selección de producto
                </Button>

                <div>
                    <h2 className="text-3xl font-bold text-foreground">
                        Tamaños de {product?.name || "Producto"}
                    </h2>
                    <p className="text-muted-foreground">
                        Gestionando tamaños específicos para este producto.
                    </p>
                </div>

                <ProductSizesContainer productId={Number(selectedProductId)} />
            </div>
        );
    }

    // VISTA INICIAL: Selector de Producto
    return (
        <div className="space-y-8 max-w-4xl mx-auto py-10">
            <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-foreground">Gestión de Tamaños</h2>
                <p className="text-muted-foreground">
                    Selecciona un producto para administrar sus tamaños disponibles.
                </p>
            </div>

            <Card className="border-2 border-dashed border-gray-200 shadow-none bg-gray-50/50">
                <CardContent className="flex flex-col items-center justify-center py-12 space-y-6">
                    <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center shadow-sm">
                        <Coffee className="h-8 w-8 text-[#5D4032]" />
                    </div>

                    <div className="w-full max-w-md space-y-4">
                        <label className="text-sm font-medium pl-1">Selecciona Producto:</label>
                        <Select onValueChange={setSelectedProductId}>
                            <SelectTrigger className="w-full h-12 bg-white text-base">
                                <SelectValue placeholder="Buscar o seleccionar producto..." />
                            </SelectTrigger>
                            <SelectContent>
                                {loading ? (
                                    <SelectItem value="loading" disabled>Cargando productos...</SelectItem>
                                ) : products.length === 0 ? (
                                    <SelectItem value="empty" disabled>No tienes productos registrados</SelectItem>
                                ) : (
                                    products.map((product) => (
                                        <SelectItem key={product.id} value={product.id.toString()}>
                                            {product.name}
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
