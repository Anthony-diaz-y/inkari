"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { toast } from "sonner";
import { Category, CategoryFormValues } from "../../types/category.types";
import { useCategoryForm } from "../../hooks/Category/useCategoryForm";
import { CategoryFormFields } from "./CategoryFormFields";
import { CategoryDialogActions } from "./CategoryDialogActions";

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
  onSave: (data: any) => Promise<void> | void; 
}

export const CategoryDialog = ({
  open,
  onOpenChange,
  category,
  onSave,
}: CategoryDialogProps) => {
  const isEditing = !!category;
  const form = useCategoryForm({ category });
  
  // Estados locales para manejo de imágenes
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sincronizar estado cuando cambia la categoría o se abre el modal
  useEffect(() => {
    if (open) {
      if (category) {
        setPreviewUrl(category.image || "");
      } else {
        setPreviewUrl("");
      }
      setSelectedFile(null);
    }
  }, [open, category]);

  // Manejador cuando el usuario selecciona un archivo en el componente hijo
  const handleFileSelect = (file: File | null) => {
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file)); // Preview local inmediata
      
      // Opcional: Si usas Zod para validar que el campo no esté vacío, podrías hacer:
      // form.setValue("image", "file-selected"); 
    }
  };

  const onSubmit = async (data: CategoryFormValues) => {
    // 1. Validación de Seguridad: Imagen obligatoria al crear
    if (!isEditing && !selectedFile) {
      toast.error("Debes seleccionar una imagen para crear la categoría");
      return; // Detenemos el proceso aquí
    }

    setIsSubmitting(true);
    try {
      // 2. Construimos el payload
      const payload = {
        ...data,
        id: category?.id,
        // Lógica: Si hay archivo nuevo (selectedFile), úsalo. Si no, usa la URL string existente.
        image: selectedFile ? selectedFile : (data.image || ""), 
      };

      await onSave(payload);

      // Limpieza y cierre
      form.reset();
      setSelectedFile(null);
      setPreviewUrl("");
      onOpenChange(false);

    } catch (error) {
      console.error(error);
      toast.error("Ocurrió un error inesperado");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#342419]">
            {isEditing ? "Editar Categoría" : "Agregar Nueva Categoría"}
          </DialogTitle>
          <DialogDescription className="text-[#847062]">
            {isEditing
              ? "Modifica los detalles de la categoría"
              : "Completa la información de la nueva categoría"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <CategoryFormFields 
              form={form} 
              previewUrl={previewUrl}
              onFileSelect={handleFileSelect}
            />
            
            <CategoryDialogActions
              isEditing={isEditing}
              onCancel={() => onOpenChange(false)}
              isLoading={isSubmitting}
            />
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};