"use client";

import { useState, useEffect } from "react";
import { Settings, Trash2, Edit, Plus, Eye, EyeOff } from "lucide-react";
import { useCustomizationCategories } from "../hooks/Customization/useCustomizationCategories";
import { useCustomizationOptions } from "../hooks/Customization/useCustomizationOptions";

import { CustomizationCategoryDialog } from "../components/Customization/CustomizationCategoryDialog";
import { CustomizationOptionDialog } from "../components/Customization/CustomizationOptionDialog";
import { CustomizationSkeleton } from "../components/Skeletons/CustomizationSkeleton";

import { CustomizationCategory, CustomizationOption } from "../types/customization.types";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";

export const CustomizationCategoriesContainer = () => {
  const [mounted, setMounted] = useState(false);
  const { categories, loading, addCategory, updateCategory, deleteCategory, toggleCategoryActive, refreshCategories } =
    useCustomizationCategories();
  const { addOption, updateOption, deleteOption, toggleOptionActive } = useCustomizationOptions(refreshCategories);

  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CustomizationCategory | null>(null);

  const [optDialogOpen, setOptDialogOpen] = useState(false);
  const [editingOption, setEditingOption] = useState<CustomizationOption | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);


  // Filtros de búsqueda y estado
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  // Calcular estadísticas (antes de cualquier condicional)
  const totalCategories = categories.length;
  const totalOptions = categories.reduce((sum, cat) => sum + (cat.options?.length || 0), 0);
  const activeOptions = categories.reduce((sum, cat) => sum + (cat.options?.filter(opt => opt.isActive !== false).length || 0), 0);
  const requiredCategories = categories.filter(cat => cat.isRequired).length;

  // Filtrar categorías según búsqueda y estado
  const filteredCategories = categories.filter(cat => {
    const matchesName = cat.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && cat.isActive !== false) ||
      (statusFilter === "inactive" && cat.isActive === false);
    return matchesName && matchesStatus;
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <CustomizationSkeleton mounted={false} />;
  }

  if (loading && categories.length === 0) {
    return <CustomizationSkeleton mounted={true} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Opciones de Personalización</h1>
          <p className="text-muted-foreground mt-1">Gestiona las categorías de opciones y sus variantes para personalizar productos</p>
        </div>
        <Button 
          onClick={() => { setEditingCategory(null); setCatDialogOpen(true); }}
          className="bg-[#5B3C29] hover:bg-[#4A2E1F]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Categoría
        </Button>
      </div>

      {/* Filtros de búsqueda y estado */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <Input
          placeholder="Buscar categoría..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={statusFilter} onValueChange={v => setStatusFilter(v as any)}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="active">Solo activas</SelectItem>
            <SelectItem value="inactive">Solo inactivas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-muted-foreground text-sm">Categorías</p>
          <p className="text-3xl font-bold text-foreground">{totalCategories}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-muted-foreground text-sm">Total Opciones</p>
          <p className="text-3xl font-bold text-foreground">{totalOptions}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-muted-foreground text-sm">Activas</p>
          <p className="text-3xl font-bold text-green-600">{activeOptions}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-muted-foreground text-sm">Obligatorias</p>
          <p className="text-3xl font-bold text-amber-600">{requiredCategories}</p>
        </div>
      </div>

      {/* Categorías */}
      {filteredCategories.length === 0 ? (
        <div className="text-center py-12">
          <Settings className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">No hay categorías que coincidan.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCategories.map((cat) => (
            <div 
              key={cat.id} 
              className={`bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow ${
                cat.isActive === false ? "bg-gray-50 opacity-60" : ""
              }`}
            >
              {/* Header de Categoría */}
              <div className={`${cat.isActive === false ? "bg-gray-100" : "bg-linear-to-r from-amber-50 to-orange-50"} p-4 border-b border-gray-200`}>
                <div className="flex justify-between items-start">
                  <div className="flex items-start gap-3 flex-1">
                    <Settings className={`w-5 h-5 mt-1 shrink-0 ${cat.isActive === false ? "text-gray-400" : "text-amber-600"}`} />
                    <div className="flex-1">
                      <h3 className={`font-semibold ${cat.isActive === false ? "text-muted-foreground line-through" : "text-foreground"}`}>
                        {cat.name}
                      </h3>
                      <p className={`text-sm mt-1 ${cat.isActive === false ? "text-gray-400" : "text-muted-foreground"}`}>
                        {cat.description}
                      </p>
                      <div className="flex gap-2 mt-3">
                        <Badge variant="secondary">{cat.selectionType === "single" ? "Selección Única" : "Múltiples"}</Badge>
                        {cat.isRequired && <Badge className="bg-red-100 text-red-800">Obligatoria</Badge>}
                        {cat.isActive !== false && <Badge className="bg-green-100 text-green-800">Activa</Badge>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => toggleCategoryActive(cat.id, cat.isActive !== false)}
                      title={cat.isActive === false ? "Activar" : "Desactivar"}
                    >
                      {cat.isActive === false ? (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Eye className="w-4 h-4 text-blue-600" />
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => { setEditingCategory(cat); setCatDialogOpen(true); }}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-red-600 hover:text-red-700"
                      onClick={() => deleteCategory(cat.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Opciones */}
              <div className="p-4">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm font-medium text-muted-foreground">
                    {cat.options?.length || 0} opciones
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="bg-[#5B3C29] text-white hover:bg-[#4A2E1F] border-0"
                    onClick={() => { setSelectedCategoryId(cat.id); setEditingOption(null); setOptDialogOpen(true); }}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Añadir Opción
                  </Button>
                </div>

                {cat.options && cat.options.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {cat.options.map((opt) => (
                      <div 
                        key={opt.id} 
                        className={`border border-gray-200 rounded p-3 hover:shadow-sm transition-shadow ${
                          opt.isActive === false ? "bg-gray-50 opacity-60" : ""
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1">
                            <p className={`font-medium ${opt.isActive === false ? "text-muted-foreground line-through" : "text-foreground"}`}>
                              {opt.name}
                            </p>
                            {opt.description && (
                              <p className="text-xs text-muted-foreground mt-1">{opt.description}</p>
                            )}
                            <p className={`text-sm font-semibold mt-2 ${opt.isActive === false ? "text-gray-400" : "text-amber-600"}`}>
                              +S/. {Number(opt.priceModifier).toFixed(2)}
                            </p>
                            {opt.isActive !== false && (
                              <Badge variant="outline" className="mt-2 text-xs">Activa</Badge>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => toggleOptionActive(opt.id, opt.isActive !== false)}
                              title={opt.isActive === false ? "Activar" : "Desactivar"}
                            >
                              {opt.isActive === false ? (
                                <EyeOff className="w-4 h-4 text-muted-foreground" />
                              ) : (
                                <Eye className="w-4 h-4 text-blue-600" />
                              )}
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => { setEditingOption(opt); setSelectedCategoryId(cat.id); setOptDialogOpen(true); }}
                              title="Editar"
                            >
                              <Edit className="w-4 h-4 text-amber-600" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-red-600 hover:text-red-700"
                              onClick={() => deleteOption(opt.id)}
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Sin opciones aún</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <CustomizationCategoryDialog
        open={catDialogOpen}
        onOpenChange={setCatDialogOpen}
        category={editingCategory}
        onSubmit={async (data) => {
          if (editingCategory) return await updateCategory(editingCategory.id, data);
          return await addCategory(data);
        }}
      />

      <CustomizationOptionDialog
        open={optDialogOpen}
        onOpenChange={setOptDialogOpen}
        option={editingOption}
        categoryName={categories.find((c) => c.id === selectedCategoryId)?.name}
        onSubmit={async (data) => {
          if (!selectedCategoryId) return false;
          if (editingOption) return await updateOption(editingOption.id, data);
          return await addOption(selectedCategoryId, data);
        }}
      />
    </div>
  );
};
