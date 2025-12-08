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

interface CategoryFormFieldsProps {
  form: UseFormReturn<CategoryFormValues>;
}

export const CategoryFormFields = ({ form }: CategoryFormFieldsProps) => {
  return (
    <>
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

      <FormField<CategoryFormValues>
        control={form.control}
        name="image"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[#342419]">
              URL de la imagen (Opcional)
            </FormLabel>
            <FormControl>
              <Input
                placeholder="https://ejemplo.com/imagen.jpg"
                className="bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
                {...field}
                value={String(field.value ?? "")}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};
