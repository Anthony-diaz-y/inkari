import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Product, ProductFormValues } from "../../types/product.types";
import { productSchema } from "../../schemas/product.schema";

interface UseProductFormProps {
  product: Product | null;
}

export const useProductForm = ({ product }: UseProductFormProps) => {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema as any) as any,
    defaultValues: {
      name: "",
      description: "",
      category: "",
      price: 0,
      stock: 0,
      image: "",
      isActive: false,
    },
  });

  useEffect(() => {
    if (product) {
      // ✅ MAPEANDO DATOS DEL BACKEND AL FORMULARIO
      form.reset({
        name: product.name,
        description: product.description || "",
        
        // Mapeamos el ID de la categoría a string para el Select
        category: product.categoryId ? String(product.categoryId) : "",
        
        // Mapeamos 'basePrice' (string del backend) a 'price' (number del input)
        price: Number(product.basePrice) || 0,
        
        stock: product.stock,
        image: product.image || "",
        isActive: product.isActive,
      });
    } else {
      form.reset({
        name: "",
        description: "",
        category: "",
        price: 0,
        stock: 0,
        image: "",
        isActive: false,
      });
    }
  }, [product, form]);

  return form;
};