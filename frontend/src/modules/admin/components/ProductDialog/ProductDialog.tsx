"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { Product, ProductFormValues } from "../../types/product.types";
import { useProductForm } from "../../hooks/Product/useProductForm";
import { ProductFormFields } from "./ProductFormFields";
import { ProductDialogActions } from "./ProductDialogActions";

interface ProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  onSave: (product: Product | Omit<Product, "id">) => void;
}

export const ProductDialog = ({
  open,
  onOpenChange,
  product,
  onSave,
}: ProductDialogProps) => {
  const isEditing = !!product;
  const form = useProductForm({ product });

  const onSubmit = (data: ProductFormValues) => {
    if (isEditing && product) {
      const updatedProduct: Product = {
        id: product.id,
        ...data,
        image: data.image || undefined,
      };
      onSave(updatedProduct);
    } else {
      const newProduct: Omit<Product, "id"> = {
        ...data,
        image: data.image || undefined,
      };
      onSave(newProduct);
    }
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#342419]">
            {isEditing ? "Editar Producto" : "Agregar Nuevo Producto"}
          </DialogTitle>
          <DialogDescription className="text-[#847062]">
            {isEditing
              ? "Modifica los detalles del producto"
              : "Completa la información del nuevo producto"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <ProductFormFields form={form} />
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

