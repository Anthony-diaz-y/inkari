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
import { Product, ProductFormValues } from "../../types/product.types";
import { useProductForm } from "../../hooks/Product/useProductForm";
import { ProductFormFields } from "./ProductFormFields";
import { ProductDialogActions } from "./ProductDialogActions";
import { getCategoriesAction } from "../../actions/category.actions";

interface ProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  onSave: (data: any) => Promise<void> | void; // ✅ CORREGIDO: Promise<void> con <>
}

export const ProductDialog = ({
  open,
  onOpenChange,
  product,
  onSave,
}: ProductDialogProps) => {
  const isEditing = !!product;
  const form = useProductForm({ product });

  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null); // ✅ TIPADO
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cargar categorías
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategoriesAction();
        if (Array.isArray(data)) {
          setCategories(data);
        } else {
          console.error("Formato de categorías inválido:", data);
          setCategories([]);
        }
      } catch (error) {
        console.error("Error cargando categorías:", error);
        toast.error("No se pudieron cargar las categorías");
      }
    };
    fetchCategories();
  }, []);

  // Sincronizar preview al abrir
  useEffect(() => {
    if (open) {
      if (product) {
        setPreviewUrl(product.image || "");
      } else {
        setPreviewUrl("");
      }
      setSelectedFile(null);
    }
  }, [open, product]);

  const handleFileSelect = (file: File | null) => {
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: ProductFormValues) => {
    if (!isEditing && !selectedFile) {
      toast.error("Debes seleccionar una imagen");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...data,
        id: product?.id,
        image: selectedFile ? selectedFile : (data.image || ""),
        basePrice: data.price,
        categoryId: Number(data.category), // ✅ Convertir a número
        description: data.description, // ✅ Asegurar que existe
      };

      await onSave(payload);
      
      form.reset();
      setSelectedFile(null);
      setPreviewUrl("");
      onOpenChange(false);
      
      toast.success(isEditing ? "Producto actualizado" : "Producto creado");
    } catch (error) {
      console.error(error);
      toast.error("Error al guardar producto");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar Producto" : "Agregar Nuevo Producto"}
          </DialogTitle>
          <DialogDescription>
            {isEditing ? "Modifica los detalles del producto" : "Completa la información del nuevo producto"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <ProductFormFields
              form={form}
              previewUrl={previewUrl}
              onFileSelect={handleFileSelect}
              categories={categories} // ✅ Pasamos categorías reales
            />

            <ProductDialogActions
              isEditing={isEditing}
              onCancel={() => onOpenChange(false)}
            />
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
