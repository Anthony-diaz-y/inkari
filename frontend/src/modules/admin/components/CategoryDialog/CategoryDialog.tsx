"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { Category, CategoryFormValues } from "../../types/category.types";
import { useCategoryForm } from "../../hooks/Category/useCategoryForm";
import { CategoryFormFields } from "./CategoryFormFields";
import { CategoryDialogActions } from "./CategoryDialogActions";

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
  onSave: (category: Category | Omit<Category, "id" | "productCount">) => void;
}

export const CategoryDialog = ({
  open,
  onOpenChange,
  category,
  onSave,
}: CategoryDialogProps) => {
  const isEditing = !!category;
  const form = useCategoryForm({ category });

  const onSubmit = (data: CategoryFormValues) => {
    if (isEditing && category) {
      const updatedCategory: Category = {
        id: category.id,
        productCount: category.productCount,
        ...data,
        image: data.image || "",
      };
      onSave(updatedCategory);
    } else {
      const newCategory: Omit<Category, "id" | "productCount"> = {
        ...data,
        image: data.image || "",
      };
      onSave(newCategory);
    }
    form.reset();
    onOpenChange(false);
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
            <CategoryFormFields form={form} />
            <CategoryDialogActions
              isEditing={isEditing}
              onCancel={() => onOpenChange(false)}
            />
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

