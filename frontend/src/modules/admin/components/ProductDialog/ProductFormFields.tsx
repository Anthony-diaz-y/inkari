"use client";

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductFormValues } from "../../types/product.types";
import { UseFormReturn } from "react-hook-form";
import { Upload, Image as ImageIcon } from "lucide-react";

// Actualizamos la interfaz para recibir isActive
interface CategoryOption {
  id: number;
  name: string;
  isActive: boolean;
}

interface ProductFormFieldsProps {
  form: UseFormReturn<ProductFormValues>;
  previewUrl?: string;
  onFileSelect?: (file: File | null) => void;
  categories: CategoryOption[];
}

export const ProductFormFields = ({ 
  form, 
  previewUrl, 
  onFileSelect,
  categories 
}: ProductFormFieldsProps) => {
  return (
    <>
      {/* --- SECCIÓN DE IMAGEN --- */}
      <div className="mb-4">
        <FormLabel className="text-[#342419] mb-2 block">Imagen del Producto</FormLabel>
        <div className="flex items-start gap-4">
          <div className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden relative flex-shrink-0">
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <ImageIcon className="text-gray-400" size={24} />
            )}
          </div>
          <div className="flex-1">
            <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-6 h-6 mb-2 text-gray-500" />
                <p className="text-xs text-gray-500"><span className="font-semibold">Click para subir</span></p>
                <p className="text-[10px] text-gray-400">Max. 5MB</p>
              </div>
              <input 
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={(e) => onFileSelect && onFileSelect(e.target.files?.[0] || null)} 
              />
            </label>
          </div>
        </div>
      </div>

      {/* --- CAMPOS DE TEXTO --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField<ProductFormValues>
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[#342419]">Nombre</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Latte Vainilla" {...field} value={String(field.value ?? "")} className="bg-[#FBF9F4]" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField<ProductFormValues>
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[#342419]">Categoría</FormLabel>
              <Select
                onValueChange={field.onChange}
                value={String(field.value || "")}
              >
                <FormControl>
                  <SelectTrigger className="bg-[#FBF9F4]">
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categories.map((cat) => (
                    //LÓGICA DE CATEGORÍAS INACTIVAS:
                    // Usamos el prop 'disabled' para impedir su selección si está inactiva.
                    // Agregamos un indicador visual (Inactiva) en el texto.
                    <SelectItem 
                        key={cat.id} 
                        value={String(cat.id)}
                        disabled={!cat.isActive} 
                        className={!cat.isActive ? "text-gray-400" : ""}
                    >
                      {cat.name} {!cat.isActive && "(Inactiva)"}
                    </SelectItem>
                  ))}
                  
                  {categories.length === 0 && (
                    <div className="p-2 text-sm text-gray-500 text-center">
                      No hay categorías disponibles
                    </div>
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField<ProductFormValues>
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[#342419]">Descripción</FormLabel>
            <FormControl>
              <Textarea placeholder="Descripción del producto..." className="resize-none bg-[#FBF9F4]" rows={3} {...field} value={String(field.value ?? "")} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-2 gap-4">
        <FormField<ProductFormValues>
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[#342419]">Precio ($)</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" {...field} className="bg-[#FBF9F4]" value={typeof field.value === "number" ? field.value : ""} onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField<ProductFormValues>
          control={form.control}
          name="stock"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[#342419]">Stock</FormLabel>
              <FormControl>
                <Input type="number" {...field} className="bg-[#FBF9F4]" value={typeof field.value === "number" ? field.value : ""} onChange={(e) => field.onChange(parseInt(e.target.value, 10) || 0)} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
};