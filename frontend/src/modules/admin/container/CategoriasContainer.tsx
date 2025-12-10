"use client";
import { useState } from "react";
import { Plus, Search, Edit, Trash2, FolderTree, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

// Componentes
import { CategoryDialog } from "../components/CategoryDialog";
import { DeleteDialog } from "../components/DeleteDialog";

// Tipos
import { Category, CategoryFormValues } from "../types/category.types";
import { CategorySchemaType } from "../schemas/category.schema";
// Hooks
import { useCategoryFilters } from "../hooks/Category/useCategoryFilters";
import { useCategories } from "../hooks/Category/useCategories"; //  Tu nuevo super hook

export const CategoriasContainer = () => {
  // 1. Usamos el hook principal que controla toda la lógica de datos
  const {
    categories,
    loading,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryActive,
  } = useCategories();

  // 2. Hook de filtros (sigue funcionando igual, alimentado por 'categories')
  const {
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    filteredCategories,
  } = useCategoryFilters(categories);

  // 3. Cálculos simples para las tarjetas de estadísticas (sin hooks complejos)
  const totalCategories = categories.length;
  const activeCategories = categories.filter(c => c.isActive).length;
  const inactiveCategories = totalCategories - activeCategories;
  const totalProducts = categories.reduce((acc, cat) => acc + (cat.productCount || 0), 0);

  // Estado local solo para la UI (Dialogs)
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  // --- MANEJADORES (Wrappers simples alrededor del hook) ---

  // --- MANEJADORES DE ACCIONES ---

  const handleSaveCategory = async (data: Category | CategoryFormValues) => {
    let success = false;
    
    // Truco: Casteamos a 'Category' para poder preguntar por el ID sin error
    const dataWithId = data as Category;

    if (dataWithId.id) {
      // EDITAR
      // El hook espera CategorySchemaType. Usamos 'as unknown' para forzar el tipo
      // y evitar la pelea de 'null' vs 'undefined'.
      success = await updateCategory(
          dataWithId.id, 
          data as unknown as CategorySchemaType
      );
    } else {
      // CREAR
      success = await addCategory(data as unknown as CategorySchemaType);
    }

    if (success) {
      closeDialog();
    }
  };

  const handleDeleteCategory = async () => {
    if (categoryToDelete) {
      const success = await deleteCategory(categoryToDelete.id);
      if (success) {
        setCategoryToDelete(null);
        setIsDeleteDialogOpen(false);
      }
    }
  };

  // --- UI HELPERS ---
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
    // Pequeño delay para limpiar el estado después de la animación de cierre
    setTimeout(() => setSelectedCategory(null), 300);
  };

  return (
    <>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-foreground">Categorías</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Gestiona las categorías de productos
        </p>
      </div>

      <Card className="p-6 mb-6">
        {/* Barra de Herramientas */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o descripción..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032]"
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

        {/* Tarjetas de Estadísticas (Stats) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
             <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
                <p className="text-2xl font-bold text-[#342419]">{totalCategories}</p>
                <p className="text-sm text-[#857162]">Total</p>
             </div>
             <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-2xl font-bold text-green-700">{activeCategories}</p>
                <p className="text-sm text-green-600">Activas</p>
             </div>
             <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-gray-600">{inactiveCategories}</p>
                <p className="text-sm text-gray-500">Inactivas</p>
             </div>
             <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-2xl font-bold text-blue-700">{totalProducts}</p>
                <p className="text-sm text-blue-600">Productos</p>
             </div>
        </div>
      </Card>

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
                <TableHead className="text-[#847062] text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">Cargando datos...</TableCell></TableRow>
              ) : filteredCategories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No se encontraron categorías
                  </TableCell>
                </TableRow>
              ) : (
                filteredCategories.map((categoria) => (
                    <TableRow key={categoria.id}>
                      <TableCell>
                        {categoria.image ? (
                          <img src={categoria.image} alt={categoria.name} className="w-12 h-12 object-cover rounded-md border" />
                        ) : (
                          <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center border">
                            <FolderTree className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">{categoria.name}</TableCell>
                      <TableCell className="max-w-[200px] truncate text-muted-foreground">
                        {categoria.description || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">
                          {categoria.productCount || 0}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={categoria.isActive ? "default" : "secondary"}
                          className={categoria.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}
                        >
                          {categoria.isActive ? "Activa" : "Inactiva"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleCategoryActive(categoria.id, categoria.isActive)}
                            title={categoria.isActive ? "Desactivar" : "Activar"}
                          >
                             {categoria.isActive ? <Power className="h-4 w-4 text-green-600" /> : <PowerOff className="h-4 w-4 text-gray-400" />}
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => openEditDialog(categoria)}>
                            <Edit className="h-4 w-4 text-blue-600" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => openDeleteDialog(categoria)}>
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* DIALOGS */}
      <CategoryDialog
        open={isDialogOpen}
        onOpenChange={closeDialog}
        category={selectedCategory}
        onSave={handleSaveCategory}
      />

      <DeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        product={categoryToDelete ? { id: categoryToDelete.id, name: categoryToDelete.name } : null}
        itemType="categoría"
        onConfirm={handleDeleteCategory}
      />
    </>
  );
};