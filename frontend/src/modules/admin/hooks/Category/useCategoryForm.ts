import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Category, CategoryFormValues } from "../../types/category.types";
import { categorySchema } from "../../schemas/category.schema";

interface UseCategoryFormProps {
  category: Category | null;
}

export const useCategoryForm = ({ category }: UseCategoryFormProps) => {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema as any) as any,
    defaultValues: {
      name: "",
      description: "",
      image: "",
      isActive: false,
    },
  });

  useEffect(() => {
    if (category) {
      form.reset({
        name: category.name,
        description: category.description,
        image: category.image || "",
        isActive: category.isActive,
      });
    } else {
      form.reset({
        name: "",
        description: "",
        image: "",
        isActive: false,
      });
    }
  }, [category, form]);

  return form;
};
