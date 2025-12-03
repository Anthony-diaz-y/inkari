"use client";

import { useState } from "react";
import { Plus, Search, Edit, Trash2, Coffee } from "lucide-react";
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
import Image from "next/image";
import { Product } from "../types/product.types";
import { CATEGORIES } from "../constants/product.constants";
import { useProducts } from "../hooks/useProducts";
import { useProductFilters } from "../hooks/useProductFilters";
import { calculateTotalStock } from "../utils/product.utils";
import { ProductDialog } from "../components/ProductDialog";
import { DeleteDialog } from "../components/DeleteDialog";

export const AdminContainer = () => {
  const { products, saveProduct, deleteProduct } = useProducts();
  const {
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    filteredProducts,
  } = useProductFilters(products);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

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

  const handleDeleteProduct = () => {
    if (productToDelete) {
      deleteProduct(productToDelete.id);
      setProductToDelete(null);
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <Image src={"/logo-inkari.png"} alt="Logo" width={70} height={70} />
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Panel Administrativo
              </h1>
              <p className="text-sm text-muted-foreground">
                Gestión de productos de cafetería
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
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

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full bg-[#FBF9F4] md:w-[200px]">
                <SelectValue placeholder="Todas las categorías" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              onClick={() => setIsDialogOpen(true)}
              className="bg-[#5B3C29] hover:bg-[#5B3C29]/90 cursor-pointer"
            >
              <Plus className="h-4 w-4 mr-2" />
              Agregar Producto
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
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
              <p className="text-2xl font-bold text-[#342419]">
                {CATEGORIES.length}
              </p>
              <p className="text-sm text-[#857162]">Categorías</p>
            </div>
            <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
              <p className="text-2xl font-bold text-[#342419]">
                {calculateTotalStock(products)}
              </p>
              <p className="text-sm text-[#857162]">Stock Total</p>
            </div>
          </div>
        </Card>

        {/* Products Table */}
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
                  <TableHead className="text-[#847062]">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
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
                        <Badge variant="secondary">{product.category}</Badge>
                      </TableCell>
                      <TableCell className="font-semibold text-foreground">
                        ${product.price.toFixed(2)}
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
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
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
      </main>

      {/* Dialogs */}
      <ProductDialog
        open={isDialogOpen}
        onOpenChange={closeDialog}
        product={selectedProduct}
        onSave={saveProduct}
      />

      <DeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        product={productToDelete}
        onConfirm={handleDeleteProduct}
      />
    </div>
  );
};
