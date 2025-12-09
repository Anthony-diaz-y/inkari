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
    },
  });

  useEffect(() => {
    if (product) {
      form.reset({
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price,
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

