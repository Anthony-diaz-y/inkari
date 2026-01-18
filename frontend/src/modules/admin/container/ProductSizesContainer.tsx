"use client";

import { useState } from "react";
import { Plus, Search, Edit, Trash2, Tag, Box, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useProductSizes } from "../hooks/Product/useProductSizes";
import { useProductSizeFilters } from "../hooks/Product/useProductSizeFilters";
import { ProductSizeDialog } from "../components/ProductSizeDialog/ProductSizeDialog";
import { ProductSize } from "../types/product-size.types";
import { DeleteDialog } from "../components/DeleteDialog";

interface ProductSizesContainerProps {
  productId: number;
}

export const ProductSizesContainer = ({ productId }: ProductSizesContainerProps) => {
  const { sizes, loading, saveSize, deleteSize, toggleSizeActive } = useProductSizes(productId);


  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<ProductSize | null>(null);
  const [sizeToDelete, setSizeToDelete] = useState<ProductSize | null>(null);

  const {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    filteredSizes
  } = useProductSizeFilters(sizes);

  // Estadísticas
  const activeCount = sizes.filter(s => s.isActive).length;
  const inactiveCount = sizes.length - activeCount;

  // Handlers
  const openEditDialog = (size: ProductSize) => {
    setSelectedSize(size);
    setIsDialogOpen(true);
  };

  const openDeleteDialog = (size: ProductSize) => {
    setSizeToDelete(size);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (sizeToDelete) {
      await deleteSize(sizeToDelete.id);
      setIsDeleteDialogOpen(false);
      setSizeToDelete(null);
    }
  };

  const handleSaveWrapper = async (data: any) => {
    const success = await saveSize(data);
    if (success) setIsDialogOpen(false);
  };

  return (
    <div className="space-y-6">

      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between bg-white">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Tamaños</p>
            <h3 className="text-2xl font-bold">{sizes.length}</h3>
          </div>
          <Box className="h-8 w-8 text-primary opacity-20" />
        </Card>
        <Card className="p-4 flex items-center justify-between bg-green-50 border-green-100">
          <div>
            <p className="text-sm font-medium text-green-600">Activos</p>
            <h3 className="text-2xl font-bold text-green-700">{activeCount}</h3>
          </div>
          <Tag className="h-8 w-8 text-green-600 opacity-20" />
        </Card>
        <Card className="p-4 flex items-center justify-between bg-gray-50 border-gray-100">
          <div>
            <p className="text-sm font-medium text-gray-600">Inactivos</p>
            <h3 className="text-2xl font-bold text-gray-700">{inactiveCount}</h3>
          </div>
          <Tag className="h-8 w-8 text-gray-600 opacity-20" />
        </Card>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex-1 flex gap-4 w-full md:w-auto">
          {/* Buscador */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar tamaños..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filtro de Estado */}
          <div className="w-full md:w-48">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full bg-white">
                <SelectValue placeholder="Todos los estados" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="active">Activos</SelectItem>
                <SelectItem value="inactive">Inactivos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          className="w-full md:w-auto bg-[#5D4032]"
          onClick={() => { setSelectedSize(null); setIsDialogOpen(true); }}
        >
          <Plus className="mr-2 h-4 w-4" /> Agregar Tamaño
        </Button>
      </div>

      {/* Grid de Cards (Diseño visual solicitado) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <p className="text-muted-foreground col-span-2 text-center py-8">Cargando tamaños...</p>
        ) : filteredSizes.length === 0 ? (
          <p className="text-muted-foreground col-span-2 text-center py-8">No se encontraron tamaños</p>
        ) : (
          filteredSizes.map((size) => (
            <Card key={size.id} className="p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 font-bold">
                    {size.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">{size.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      Precio Extra: <span className="font-medium text-foreground">
                        {Number(size.priceModifier) > 0 ? `+S/ ${Number(size.priceModifier).toFixed(2)}` : "Base"}
                      </span>
                    </p>
                  </div>
                </div>
                <Badge variant={size.isActive ? "default" : "secondary"}
                  className={size.isActive ? "bg-green-100 text-green-700 hover:bg-green-200" : ""}
                >
                  {size.isActive ? "Activo" : "Inactivo"}
                </Badge>
              </div>

              <div className="flex justify-end gap-2 border-t pt-3 mt-auto">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSizeActive(size.id, size.isActive)}
                  title={size.isActive ? "Desactivar" : "Activar"}
                  className={
                    size.isActive
                      ? "hover:bg-orange-50 hover:text-orange-600"
                      : "hover:bg-green-50 hover:text-green-600"
                  }
                >
                  {size.isActive ? (
                    <PowerOff className="h-4 w-4" />
                  ) : (
                    <Power className="h-4 w-4" />
                  )}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => openEditDialog(size)}>
                  <Edit className="h-4 w-4 text-gray-500" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => openDeleteDialog(size)}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Diálogos */}
      <ProductSizeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        size={selectedSize}
        onSave={handleSaveWrapper}
      />

      <DeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        product={sizeToDelete as any}
        onConfirm={handleDelete}
      />

    </div>
  );
};
