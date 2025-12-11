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
  onSave: (data: any) => Promise<boolean | void>;
}

//Interface extendida para incluir isActive
interface CategoryOption {
  id: number;
  name: string;
  isActive: boolean; 
}

export const ProductDialog = ({
  open,
  onOpenChange,
  product,
  onSave,
}: ProductDialogProps) => {
  const isEditing = !!product;
  const form = useProductForm({ product });

  //Estado tipado correctamente con isActive
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cargar categorías
  useEffect(() => {
    const fetchCategories = async () => {
      if (!open) return;
      try {
        const data = await getCategoriesAction();
        if (Array.isArray(data)) {
          // Asumimos que data trae {id, name, isActive}
          setCategories(data as CategoryOption[]);
        } else {
          setCategories([]);
        }
      } catch (error) {
        console.error("Error cargando categorías:", error);
      }
    };
    fetchCategories();
  }, [open]);

  // Reset al abrir/cerrar
  useEffect(() => {
    if (open) {
      if (product) {
        setPreviewUrl(product.image || "");
        form.reset({
          name: product.name,
          description: product.description || "",
          category: product.categoryId ? String(product.categoryId) : "",
          price: Number(product.basePrice) || 0,
          stock: product.stock,
          image: product.image || "",
          isActive: product.isActive,
        });
      } else {
        setPreviewUrl("");
        form.reset({
            name: "",
            description: "",
            category: "",
            price: 0,
            stock: 0,
            image: "",
            isActive: true, // Nuevo producto activo por defecto
          });
      }
      setSelectedFile(null);
    } 
  }, [open, product, form]);

  const handleFileSelect = (file: File | null) => {
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      form.setValue("image", file, { shouldValidate: true });
    }
  };

  const onSubmit = async (data: ProductFormValues) => {
    // Validación manual de imagen solo al crear
    if (!isEditing && !selectedFile && !data.image) {
      toast.error("Debes seleccionar una imagen");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...data,
        id: product?.id,
        // Enviamos el archivo si existe, sino lo que haya en data.image
        image: selectedFile ? selectedFile : (data.image || ""),
      };

      const success = await onSave(payload);
      
      if (success !== false) {
          form.reset();
          setSelectedFile(null);
          setPreviewUrl("");
          onOpenChange(false);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error al procesar solicitud");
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
              categories={categories} // Pasamos la lista con isActive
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