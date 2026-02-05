"use client";

import { useState, useMemo } from "react";
import { Plus, Search, Tag, Box, Pencil, Coffee, Trash2 } from "lucide-react";
import Image from "next/image";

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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { useCustomizableProducts } from "../hooks/Customization/useCustomizableProducts";
import { CustomizableProductsSkeleton } from "../components/Skeletons/CustomizableProductsSkeleton";
import type { CustomizableProduct } from "../types/product-customization.types";
import { ProductCustomizationDialog } from "../components/Customization/ProductCustomizationDialog";
import { removeAllCustomizationsAction } from "../actions/product-customization.actions";
import { toast } from "sonner";

export const ProductosPersonalizadosContainer = () => {
  const { products: allProducts, loading, search, setSearch, refresh } = useCustomizableProducts();

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<CustomizableProduct | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [productToDelete, setProductToDelete] = useState<CustomizableProduct | null>(null);

  // Filtrar: solo productos con personalización + filtro de estado
  const products = useMemo(() => {
    return allProducts
      .filter(
        (p) =>
          (p.sizesCount ?? p.sizes?.length ?? 0) > 0 ||
          (p.customizationsCount ?? p.customizations?.length ?? 0) > 0
      )
      .filter((p) => {
        if (statusFilter === "all") return true;
        if (statusFilter === "active") return p.isActive !== false;
        return p.isActive === false;
      });
  }, [allProducts, statusFilter]);

  const stats = useMemo(() => {
    const total = allProducts.filter(
      (p) =>
        (p.sizesCount ?? p.sizes?.length ?? 0) > 0 ||
        (p.customizationsCount ?? p.customizations?.length ?? 0) > 0
    ).length;
    const activos = allProducts.filter(
      (p) =>
        ((p.sizesCount ?? p.sizes?.length ?? 0) > 0 ||
          (p.customizationsCount ?? p.customizations?.length ?? 0) > 0) &&
        p.isActive !== false
    ).length;
    const totalSizes = allProducts
      .filter(
        (p) =>
          (p.sizesCount ?? p.sizes?.length ?? 0) > 0 ||
          (p.customizationsCount ?? p.customizations?.length ?? 0) > 0
      )
      .reduce((acc, p) => acc + (p.sizesCount ?? p.sizes?.length ?? 0), 0);
    return { total, activos, totalSizes };
  }, [allProducts]);

  const openCreate = () => {
    setSelected(null);
    setOpen(true);
  };

  const openEdit = (p: CustomizableProduct) => {
    setSelected(p);
    setOpen(true);
  };

  const openDeleteConfirm = (p: CustomizableProduct) => {
    setProductToDelete(p);
    setDeleteDialog(true);
  };

  const handleDelete = async () => {
    if (!productToDelete) return;

    const result = await removeAllCustomizationsAction(productToDelete.id);
    if (result.success) {
      toast.success("Personalización eliminada correctamente");
      setDeleteDialog(false);
      setProductToDelete(null);
      refresh();
    } else {
      toast.error(result.error || "Error al eliminar");
    }
  };

  if (loading && products.length === 0) return <CustomizableProductsSkeleton />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Personalización de Productos</h2>
        <p className="text-sm text-gray-600 mt-1">
          Vincula productos con tamaños y opciones de personalización disponibles
        </p>
      </div>

      {/* Barra de búsqueda + filtros + botón */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 flex flex-col sm:flex-row gap-3">
          {/* Buscador */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar productos personalizables..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-white border-gray-200 focus:border-[#5D4032] focus:ring-[#5D4032]"
            />
          </div>

         
        </div>

        <Button
          className="w-full lg:w-auto bg-[#5D4032] hover:bg-[#4a3328] text-white shadow-sm"
          onClick={openCreate}
        >
          <Plus className="mr-2 h-4 w-4" />
          Personalizar Producto
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 bg-white border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Productos Personalizables</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</h3>
            </div>
            <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
              <Box className="h-6 w-6 text-gray-600" />
            </div>
          </div>
        </Card>

        <Card className="p-5 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700">Activos</p>
              <h3 className="text-3xl font-bold text-green-800 mt-1">{stats.activos}</h3>
            </div>
            <div className="h-12 w-12 rounded-full bg-green-200/50 flex items-center justify-center">
              <Tag className="h-6 w-6 text-green-700" />
            </div>
          </div>
        </Card>

        <Card className="p-5 bg-white border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tamaños Configurados</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-1">{stats.totalSizes}</h3>
            </div>
            <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
              <Coffee className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Lista de productos */}
      <div className="space-y-4">
        {products.length === 0 ? (
          <Card className="p-12 text-center bg-white border-gray-200 shadow-sm">
            <Box className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600 mb-4">
              {statusFilter === "all"
                ? "No hay productos con personalización configurada"
                : statusFilter === "active"
                ? "No hay productos activos"
                : "No hay productos inactivos"}
            </p>
            <Button className="bg-[#5D4032] hover:bg-[#4a3328]" onClick={openCreate}>
              Configurar primer producto
            </Button>
          </Card>
        ) : (
          products.map((p) => (
            <Card
              key={p.id}
              className="p-5 bg-white border-gray-200 hover:shadow-lg hover:border-gray-300 transition-all duration-200"
            >
              <div className="flex gap-4 items-start">
                {/* Imagen */}
                <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0 shadow-sm">
                  {p.image ? (
                    <Image src={p.image} alt={p.name} fill className="object-cover" sizes="80px" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <Coffee className="h-8 w-8 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Contenido */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{p.name}</h3>
                      <p className="text-sm text-gray-600">
                        Precio Base:{" "}
                        <span className="font-semibold text-gray-900">
                          S/ {Number(p.price ?? 0).toFixed(2)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge
                        variant={p.isActive !== false ? "default" : "secondary"}
                        className={
                          p.isActive !== false
                            ? "bg-green-100 text-green-700 border-green-200"
                            : "bg-gray-100 text-gray-600 border-gray-200"
                        }
                      >
                        {p.isActive !== false ? "Activo" : "Inactivo"}
                      </Badge>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-gray-100"
                        onClick={() => openEdit(p)}
                        title="Editar"
                      >
                        <Pencil className="h-4 w-4 text-gray-600" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-red-50"
                        onClick={() => openDeleteConfirm(p)}
                        title="Eliminar personalización"
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>

                  {/* Grid 2 columnas */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Tamaños */}
                    <div className="bg-orange-50/50 rounded-lg p-3 border border-orange-100">
                      <p className="text-xs font-semibold text-orange-900 mb-2 flex items-center gap-1.5">
                        <Coffee className="h-3.5 w-3.5" />
                        Tamaños Disponibles ({p.sizes?.length ?? 0})
                      </p>
                      {(p.sizes?.length ?? 0) > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {(p.sizes ?? []).map((ps: any) => (
                            <span
                              key={ps.id}
                              className="text-xs px-2.5 py-1 rounded-md bg-white text-orange-700 border border-orange-200 font-medium shadow-sm"
                            >
                              {ps.size?.name ?? "Tamaño"}
                              {Number(ps.priceModifier ?? 0) > 0
                                ? ` +S/ ${Number(ps.priceModifier).toFixed(2)}`
                                : ""}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-gray-500 italic">Sin tamaños</p>
                      )}
                    </div>

                    {/* Opciones */}
                    <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-100">
                      <p className="text-xs font-semibold text-blue-900 mb-2 flex items-center gap-1.5">
                        <Tag className="h-3.5 w-3.5" />
                        Opciones de Personalización ({p.customizations?.length ?? 0})
                      </p>
                      {(p.customizations?.length ?? 0) > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {(p.customizations ?? []).map((pc: any) => (
                            <span
                              key={pc.id}
                              className="text-xs px-2.5 py-1 rounded-md bg-white text-blue-700 border border-blue-200 font-medium shadow-sm"
                            >
                              {pc.customizationCategory?.name ?? "Categoría"}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-gray-500 italic">Sin opciones</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <ProductCustomizationDialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) setSelected(null);
        }}
        product={selected}
        onSaved={refresh}
      />

      {/* Dialog de confirmación para eliminar */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar personalización?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminarán <strong>todos los tamaños y opciones de personalización</strong> configurados para{" "}
              <strong>{productToDelete?.name}</strong>. El producto seguirá existiendo, pero ya no será personalizable.
              <br />
              <br />
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
