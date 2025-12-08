"use client";

import { useState, useMemo } from "react";
import { Plus, Search, Edit, Trash2, FolderTree, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CategoryDialog } from "../components/CategoryDialog";
import { DeleteDialog } from "../components/DeleteDialog";
import { Category } from "../types/category.types";
import { useCategories } from "../hooks/Category/useCategories";
import { useCategoryFilters } from "../hooks/Category/useCategoryFilters";
import { useProducts } from "../hooks/Product/useProducts";
import { calculateCategoryStats } from "../utils/category.utils";

export const CategoriasContainer = () => {
  // Obtener productos para contar productos por categoría
  const { products } = useProducts();

  const {
    categories,
    saveCategory,
    deleteCategory,
    toggleCategoryActive,
  } = useCategories();

  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    filteredCategories,
  } = useCategoryFilters(categories);

  // Calcular estadísticas y productos por categoría
  const stats = useMemo(() => {
    return calculateCategoryStats(categories, products);
  }, [categories, products]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  const openEditDialog = (category: Category) => {
    setSelectedCategory(category);
    setIsDialogOpen(true);
  };

  const openDeleteDialog = (category: Category) => {
    setCategoryToDelete(category);
    setIsDeleteDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setSelectedCategory(null);
  };

  const handleDeleteCategory = () => {
    if (categoryToDelete) {
      deleteCategory(categoryToDelete.id);
      setCategoryToDelete(null);
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <>
      {/* Page Title */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-foreground">Categorías</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Gestiona las categorías de productos
        </p>
      </div>

      {/* Actions Bar */}
      <Card className="p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o descripción..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full bg-[#FBF9F4] md:w-[200px]">
              <SelectValue placeholder="Todos los estados" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="active">Activas</SelectItem>
              <SelectItem value="inactive">Inactivas</SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={() => setIsDialogOpen(true)}
            className="bg-[#5B3C29] hover:bg-[#5B3C29]/90 cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            Agregar Categoría
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {stats.totalCategories}
            </p>
            <p className="text-sm text-[#857162]">Total Categorías</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {filteredCategories.length}
            </p>
            <p className="text-sm text-[#857162]">Mostradas</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-green-700">
              {stats.activeCategories}
            </p>
            <p className="text-sm text-[#857162]">Activas</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-gray-600">
              {stats.inactiveCategories}
            </p>
            <p className="text-sm text-[#857162]">Inactivas</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {stats.totalProductsInCategories}
            </p>
            <p className="text-sm text-[#857162]">Productos Totales</p>
          </div>
        </div>
      </Card>

      {/* Categories Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#847062]">Imagen</TableHead>
                <TableHead className="text-[#847062]">Nombre</TableHead>
                <TableHead className="text-[#847062]">Descripción</TableHead>
                <TableHead className="text-[#847062]">Productos</TableHead>
                <TableHead className="text-[#847062]">Estado</TableHead>
                <TableHead className="text-[#847062]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCategories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <p className="text-muted-foreground">
                      No se encontraron categorías
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredCategories.map((categoria) => {
                  // Contar productos reales para esta categoría
                  const productCount = stats.categoriesWithRealCounts.find(
                    (cat) => cat.id === categoria.id
                  )?.productCount || 0;

                  return (
                    <TableRow key={categoria.id}>
                      <TableCell>
                        {categoria.image ? (
                          <img
                            src={categoria.image}
                            alt={categoria.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                            <FolderTree className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-foreground">
                          {categoria.name}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {categoria.description}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="font-semibold px-2.5 py-0.5"
                        >
                          {productCount} {productCount === 1 ? "producto" : "productos"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={categoria.isActive ? "default" : "secondary"}
                          className={
                            categoria.isActive
                              ? "bg-green-100 text-green-800 hover:bg-green-100"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-100"
                          }
                        >
                          {categoria.isActive ? "Activa" : "Inactiva"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleCategoryActive(categoria.id)}
                            title={
                              categoria.isActive
                                ? "Desactivar categoría"
                                : "Activar categoría"
                            }
                            className={
                              categoria.isActive
                                ? "hover:bg-orange-50 hover:text-orange-600"
                                : "hover:bg-green-50 hover:text-green-600"
                            }
                          >
                            {categoria.isActive ? (
                              <PowerOff className="h-4 w-4" />
                            ) : (
                              <Power className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(categoria)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDeleteDialog(categoria)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Dialogs */}
      <CategoryDialog
        open={isDialogOpen}
        onOpenChange={closeDialog}
        category={selectedCategory}
        onSave={saveCategory}
      />

      <DeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        product={
          categoryToDelete
            ? {
                id: categoryToDelete.id,
                name: categoryToDelete.name,
              }
            : null
        }
        itemType="categoría"
        onConfirm={handleDeleteCategory}
      />
    </>
  );
};
