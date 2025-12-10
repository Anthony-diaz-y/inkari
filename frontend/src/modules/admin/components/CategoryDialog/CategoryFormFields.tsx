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
import { CategoryFormValues } from "../../types/category.types";
import { UseFormReturn } from "react-hook-form";
import { Image as ImageIcon, Upload } from "lucide-react";

interface CategoryFormFieldsProps {
  form: UseFormReturn<CategoryFormValues>;
  previewUrl: string;
  onFileSelect: (file: File | null) => void;
}

export const CategoryFormFields = ({ 
  form, 
  previewUrl, 
  onFileSelect 
}: CategoryFormFieldsProps) => {
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onFileSelect(file);
  };

  return (
    <div className="space-y-4">
      {/* SECCIÓN DE IMAGEN VISUAL */}
      <div className="space-y-2">
        <FormLabel className="text-[#342419]">Imagen de Portada</FormLabel>
        <div className="flex items-start gap-4">
          {/* Caja de Previsualización */}
          <div className="relative w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-[#FBF9F4] overflow-hidden shrink-0 group">
            {previewUrl ? (
              <img 
                src={previewUrl} 
                alt="Preview" 
                className="w-full h-full object-cover" 
              />
            ) : (
              <ImageIcon className="text-gray-400" size={24} />
            )}
            
            {/* Overlay hover para cambiar imagen */}
            <label className="absolute inset-0 bg-black/40 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-xs font-medium">
              <Upload size={16} className="mb-1" />
              Cambiar
              <input 
                type="file" 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange} 
              />
            </label>
          </div>

          {/* Texto de ayuda y input oculto alternativo */}
          <div className="flex-1 text-sm text-gray-500">
            <p className="mb-2">Sube una imagen representativa (JPG, PNG).</p>
            <label className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer shadow-sm transition-colors">
              Seleccionar archivo
              <input 
                type="file" 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange} 
              />
            </label>
            
            {/* CORRECCIÓN: Accedemos directamente al error en lugar de usar FormField */}
            {form.formState.errors.image && (
              <p className="text-red-500 text-xs mt-2 font-medium">
                {form.formState.errors.image.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <FormField<CategoryFormValues>
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[#342419]">
              Nombre de la Categoría
            </FormLabel>
            <FormControl>
              <Input
                placeholder="Ej: Bebidas Calientes"
                {...field}
                value={String(field.value ?? "")}
                className="bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField<CategoryFormValues>
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[#342419]">Descripción</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Describe la categoría detalladamente..."
                className="resize-none bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
                rows={4}
                {...field}
                value={String(field.value ?? "")}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};