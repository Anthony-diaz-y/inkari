// src/modules/admin/container/SizesContainer.tsx
"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Power, PowerOff, Edit, Trash2, Tag, Box } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { DeleteDialog } from "../components/DeleteDialog";
import { useSizes } from "../hooks/Size/useSizes";
import type { Size } from "../types/size.types";
import { SizeDialog } from "../components/SizeDialog/SizeDialog";

export const SizesContainer = () => {
  const { sizes, loading, saveSize, deleteSize, toggleSizeActive } = useSizes();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [sizeToDelete, setSizeToDelete] = useState<Size | null>(null);

  const filteredSizes = useMemo(() => {
    return sizes.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.volume || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ? true : statusFilter === "active" ? s.isActive : !s.isActive;

      return matchesSearch && matchesStatus;
    });
  }, [sizes, searchTerm, statusFilter]);

  const activeCount = sizes.filter((s) => s.isActive).length;
  const inactiveCount = sizes.length - activeCount;

  const openCreate = () => {
    setSelectedSize(null);
    setIsDialogOpen(true);
  };

  const openEdit = (size: Size) => {
    setSelectedSize(size);
    setIsDialogOpen(true);
  };

  const openDelete = (size: Size) => {
    setSizeToDelete(size);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!sizeToDelete) return;
    const ok = await deleteSize(sizeToDelete.id);
    if (ok) {
      setIsDeleteDialogOpen(false);
      setSizeToDelete(null);
    }
  };

  const handleSave = async (payload: any) => {
    const ok = await saveSize(payload);
    if (ok) setIsDialogOpen(false);
  };

  return (
    <div className="space-y-6">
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

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex-1 flex gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar tamaños..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="w-full md:w-48">
            <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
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

        <Button className="w-full md:w-auto " onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Agregar Tamaño
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <p className="text-muted-foreground col-span-2 text-center py-8">Cargando tamaños...</p>
        ) : filteredSizes.length === 0 ? (
          <p className="text-muted-foreground col-span-2 text-center py-8">No se encontraron tamaños</p>
        ) : (
          filteredSizes.map((s) => (
            <Card key={s.id} className="p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-700 font-bold">
                    {s.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">{s.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {s.volume ? s.volume : "Sin volumen"} • Precio Extra:{" "}
                      <span className="font-medium text-foreground">
                        {Number(s.basePriceModifier) > 0 ? `+S/ ${Number(s.basePriceModifier).toFixed(2)}` : "Base"}
                      </span>
                    </p>
                  </div>
                </div>

                <Badge
                  variant={s.isActive ? "default" : "secondary"}
                  className={s.isActive ? "bg-green-100 text-green-700 hover:bg-green-200" : ""}
                >
                  {s.isActive ? "Activo" : "Inactivo"}
                </Badge>
              </div>

              <div className="text-sm text-muted-foreground mb-3">
                {s.description ? s.description : "Sin descripción"}
              </div>

              <div className="flex justify-end gap-2 border-t pt-3 mt-auto">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSizeActive(s.id, s.isActive)}
                  title={s.isActive ? "Desactivar" : "Activar"}
                  className={s.isActive ? "hover:bg-orange-50 hover:text-orange-600" : "hover:bg-green-50 hover:text-green-600"}
                >
                  {s.isActive ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                </Button>

                <Button variant="ghost" size="sm" onClick={() => openEdit(s)}>
                  <Edit className="h-4 w-4 text-gray-500" />
                </Button>

                <Button variant="ghost" size="sm" onClick={() => openDelete(s)}>
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <SizeDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} size={selectedSize} onSave={handleSave} />

      <DeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        product={sizeToDelete as any}
        onConfirm={handleDelete}
      />
    </div>
  );
};
