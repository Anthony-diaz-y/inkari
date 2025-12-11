"use client";

import { useState } from "react";
import { Plus, Search, Edit, Trash2, Coffee, Power, PowerOff } from "lucide-react";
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
import { Product } from "../types/product.types";
import { useCategories } from "../hooks/Category/useCategories";
import { useProducts } from "../hooks/Product/useProducts";
import { useProductFilters } from "../hooks/Product/useProductFilters";
import { calculateTotalStock } from "../utils/product.utils";
import { ProductDialog } from "../components/ProductDialog";
import { DeleteDialog } from "../components/DeleteDialog";

export const ProductosContainer = () => {
  // 1. Datos dinámicos desde la BBDD
  const { products, saveProduct, deleteProduct, toggleProductActive, loading } = useProducts();
  const { categories } = useCategories(); //Obtenemos categorías reales

  // 2. Filtros locales sobre los datos traídos
  const {
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    filteredProducts,
  } = useProductFilters(products);

  // 3. Estados de los diálogos
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Handlers para abrir modales
  const openEditDialog = (product: Product) => {
    setSelectedProduct(product);
    setIsDialogOpen(true);
  };

  const openDeleteDialog = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setSelectedProduct(null);
  };

  // Handler de eliminación
  const handleDeleteProduct = async () => {
    if (productToDelete) {
      await deleteProduct(productToDelete.id);
      setProductToDelete(null);
      setIsDeleteDialogOpen(false);
    }
  };

  // Handler de guardado (Crear/Editar)
  const handleSaveWrapper = async (data: any) => {
    // saveProduct ya maneja la lógica de crear o actualizar internamente
    const success = await saveProduct(data);
    if (success) {
      closeDialog();
    }
  };

  return (
    <>
      {/* Título de la Página */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-foreground">Productos</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Gestiona todos los productos de tu cafetería
        </p>
      </div>

      {/* Barra de Acciones y Filtros */}
      <Card className="p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Buscador */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o descripción..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
            />
          </div>

          {/* Filtro de Categoría (Dinámico) */}
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full bg-[#FBF9F4] md:w-[200px]">
              <SelectValue placeholder="Todas las categorías" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              {/*Mapeamos las categorías de la BBDD */}
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.name}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Filtro de Estado */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full bg-[#FBF9F4] md:w-[200px]">
              <SelectValue placeholder="Todos los estados" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="active">Activos</SelectItem>
              <SelectItem value="inactive">Inactivos</SelectItem>
            </SelectContent>
          </Select>

          {/* Botón Agregar */}
          <Button
            onClick={() => { setSelectedProduct(null); setIsDialogOpen(true); }}
            className="bg-[#5B3C29] hover:bg-[#5B3C29]/90 cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            Agregar Producto
          </Button>
        </div>

        {/* Tarjetas de Estadísticas */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {products.length}
            </p>
            <p className="text-sm text-[#857162]">Total Productos</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {filteredProducts.length}
            </p>
            <p className="text-sm text-[#857162]">Mostrados</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            {/*Tipado explícito para evitar error ts(7006) */}
            <p className="text-2xl font-bold text-green-700">
              {products.filter((p: Product) => p.isActive).length}
            </p>
            <p className="text-sm text-[#857162]">Activos</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            {/* Tipado explícito */}
            <p className="text-2xl font-bold text-gray-600">
              {products.filter((p: Product) => !p.isActive).length}
            </p>
            <p className="text-sm text-[#857162]">Inactivos</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {calculateTotalStock(products)}
            </p>
            <p className="text-sm text-[#857162]">Stock Total</p>
          </div>
        </div>
      </Card>

      {/* Tabla de Productos */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#847062]">Imagen</TableHead>
                <TableHead className="text-[#847062]">Producto</TableHead>
                <TableHead className="text-[#847062]">Categoría</TableHead>
                <TableHead className="text-[#847062]">Precio</TableHead>
                <TableHead className="text-[#847062]">Stock</TableHead>
                <TableHead className="text-[#847062]">Estado</TableHead>
                <TableHead className="text-[#847062]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <p className="text-muted-foreground">Cargando productos...</p>
                  </TableCell>
                </TableRow>
              ) : filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <p className="text-muted-foreground">
                      No se encontraron productos
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                          <Coffee className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">
                          {product.name}
                        </p>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {product.description}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {product.category?.name || "Sin categoría"}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      {/* Manejo seguro de basePrice si viene como string */}
                      S/ {Number(product.basePrice).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className="text-black font-semibold px-2.5 py-0.5"
                        variant={
                          product.stock < 20 ? "destructive" : "default"
                        }
                      >
                        {product.stock} und.
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={product.isActive ? "default" : "secondary"}
                        className={
                          product.isActive
                            ? "bg-green-100 text-green-800 hover:bg-green-100"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-100"
                        }
                      >
                        {product.isActive ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleProductActive(product.id, product.isActive)}
                          title={product.isActive ? "Desactivar" : "Activar"}
                          className={
                            product.isActive
                              ? "hover:bg-orange-50 hover:text-orange-600"
                              : "hover:bg-green-50 hover:text-green-600"
                          }
                        >
                          {product.isActive ? (
                            <PowerOff className="h-4 w-4" />
                          ) : (
                            <Power className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(product)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openDeleteDialog(product)}
                        >
                          <Trash2 className="h-4 w-4" />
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

      {/* Dialogs */}
      <ProductDialog
        open={isDialogOpen}
        onOpenChange={closeDialog}
        product={selectedProduct}
        onSave={handleSaveWrapper}
      />

      <DeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        product={productToDelete}
        onConfirm={handleDeleteProduct}
      />
    </>
  );
};