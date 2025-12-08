"use client";

import { Plus, Search, Edit, Trash2, FolderTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export const CategoriasContainer = () => {
  // TODO: Implementar lógica de categorías
  const categorias = [
    { id: "1", name: "Bebidas Calientes", description: "Cafés, tés y bebidas calientes", productCount: 15 },
    { id: "2", name: "Bebidas Frías", description: "Refrescantes bebidas frías", productCount: 8 },
    { id: "3", name: "Postres", description: "Dulces y postres", productCount: 12 },
  ];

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
              placeholder="Buscar categoría..."
              className="pl-10 bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
            />
          </div>

          <Button
            className="bg-[#5B3C29] hover:bg-[#5B3C29]/90 cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            Agregar Categoría
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {categorias.length}
            </p>
            <p className="text-sm text-[#857162]">Total Categorías</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {categorias.reduce((acc, cat) => acc + cat.productCount, 0)}
            </p>
            <p className="text-sm text-[#857162]">Productos Totales</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {Math.round(categorias.reduce((acc, cat) => acc + cat.productCount, 0) / categorias.length)}
            </p>
            <p className="text-sm text-[#857162]">Promedio por Categoría</p>
          </div>
        </div>
      </Card>

      {/* Categories Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#847062]">Nombre</TableHead>
                <TableHead className="text-[#847062]">Descripción</TableHead>
                <TableHead className="text-[#847062]">Productos</TableHead>
                <TableHead className="text-[#847062]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categorias.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    <p className="text-muted-foreground">
                      No se encontraron categorías
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                categorias.map((categoria) => (
                  <TableRow key={categoria.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <FolderTree className="h-5 w-5 text-[#5B3C29]" />
                        <p className="font-medium text-foreground">
                          {categoria.name}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-muted-foreground">
                        {categoria.description}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {categoria.productCount} productos
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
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
    </>
  );
};

