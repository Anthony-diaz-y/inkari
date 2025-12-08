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
import { CATEGORIES } from "../../constants/product.constants";
import { UseFormReturn } from "react-hook-form";

interface ProductFormFieldsProps {
  form: UseFormReturn<ProductFormValues>;
}

export const ProductFormFields = ({ form }: ProductFormFieldsProps) => {
  return (
    <>
      <FormField<ProductFormValues>
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[#342419]">Nombre del Producto</FormLabel>
            <FormControl>
              <Input
                placeholder="Ej: Latte Vainilla"
                {...field}
                value={String(field.value ?? "")}
                className="bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField<ProductFormValues>
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[#342419]">Descripción</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Describe el producto detalladamente..."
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
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona una categoría" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField<ProductFormValues>
        control={form.control}
        name="image"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[#342419]">
              URL de Imagen (opcional)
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

      <div className="grid grid-cols-2 gap-4">
        <FormField<ProductFormValues>
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[#342419]">Precio ($)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
                  {...field}
                  value={typeof field.value === "number" ? field.value : ""}
                  onChange={(e) =>
                    field.onChange(e.target.value ? parseFloat(e.target.value) : 0)
                  }
                />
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
              <FormLabel className="text-[#342419]">Stock (unidades)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="0"
                  className="bg-[#FBF9F4] focus-visible:border-2 focus-visible:border-[#5D4032] focus-visible:ring-0"
                  {...field}
                  value={typeof field.value === "number" ? field.value : ""}
                  onChange={(e) =>
                    field.onChange(e.target.value ? parseInt(e.target.value, 10) : 0)
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
};

