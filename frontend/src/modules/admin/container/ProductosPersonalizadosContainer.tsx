"use client";

import { Plus, Search, Edit, Trash2, Package } from "lucide-react";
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

export const ProductosPersonalizadosContainer = () => {
  // TODO: Implementar lógica de productos personalizados
  const productosPersonalizados = [
    { id: "1", name: "Café Personalizado #1", customer: "Cliente A", status: "Activo", createdAt: "2024-01-15" },
    { id: "2", name: "Bebida Especial #2", customer: "Cliente B", status: "Pendiente", createdAt: "2024-01-16" },
    { id: "3", name: "Combo Personalizado #3", customer: "Cliente C", status: "Activo", createdAt: "2024-01-17" },
  ];

  return (
    <>
      {/* Page Title */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-foreground">Personalizados</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Gestiona los productos personalizados por clientes
        </p>
      </div>

      {/* Actions Bar */}
      <Card className="p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar producto personalizado..."
              className="pl-10 bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
            />
          </div>

          <Button
            className="bg-[#5B3C29] hover:bg-[#5B3C29]/90 cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-2" />
            Agregar Producto Personalizado
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {productosPersonalizados.length}
            </p>
            <p className="text-sm text-[#857162]">Total Productos</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {productosPersonalizados.filter(p => p.status === "Activo").length}
            </p>
            <p className="text-sm text-[#857162]">Activos</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {productosPersonalizados.filter(p => p.status === "Pendiente").length}
            </p>
            <p className="text-sm text-[#857162]">Pendientes</p>
          </div>
          <div className="text-center p-3 bg-[#F2EDE3] rounded-lg">
            <p className="text-2xl font-bold text-[#342419]">
              {new Set(productosPersonalizados.map(p => p.customer)).size}
            </p>
            <p className="text-sm text-[#857162]">Clientes Únicos</p>
          </div>
        </div>
      </Card>

      {/* Products Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-[#847062]">Producto</TableHead>
                <TableHead className="text-[#847062]">Cliente</TableHead>
                <TableHead className="text-[#847062]">Estado</TableHead>
                <TableHead className="text-[#847062]">Fecha Creación</TableHead>
                <TableHead className="text-[#847062]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {productosPersonalizados.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <p className="text-muted-foreground">
                      No se encontraron productos personalizados
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                productosPersonalizados.map((producto) => (
                  <TableRow key={producto.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Package className="h-5 w-5 text-[#5B3C29]" />
                        <p className="font-medium text-foreground">
                          {producto.name}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-foreground">
                        {producto.customer}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={producto.status === "Activo" ? "default" : "secondary"}
                        className={
                          producto.status === "Activo"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }
                      >
                        {producto.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-muted-foreground">
                        {producto.createdAt}
                      </p>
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

