"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { ProductSize, ProductSizeFormValues } from "../../types/product-size.types";
import { productSizeSchema } from "../../schemas/product-size.schema";

interface ProductSizeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  size: ProductSize | null;
  onSave: (data: any) => Promise<void>;
}

export function ProductSizeDialog({
  open,
  onOpenChange,
  size,
  onSave,
}: ProductSizeDialogProps) {
  const form = useForm<ProductSizeFormValues>({
    resolver: zodResolver(productSizeSchema) as any,
    defaultValues: {
      name: "",
      priceModifier: 0,
      isActive: true,
    },
  });

  useEffect(() => {
    if (size) {
      form.reset({
        name: size.name,
        priceModifier: Number(size.priceModifier),
        isActive: size.isActive,
      });
    } else {
      form.reset({
        name: "",
        priceModifier: 0,
        isActive: true,
      });
    }
  }, [size, form, open]);

  const onSubmit = async (data: ProductSizeFormValues) => {
    const payload: any = { ...data };

    if (size) {
      // Editar
      payload.id = size.id;
      // No actualizamos isActive al editar para mantener consistencia con backend
      delete payload.isActive;
    } else {
      // Crear
      payload.isActive = true;
    }

    await onSave(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {size ? "Editar Tamaño" : "Nuevo Tamaño"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Tamaño</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Pequeño, Mediano..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priceModifier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Precio Extra (S/)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.10"
                      placeholder="0.00"
                      {...field}
                      value={field.value === 0 ? 0 : field.value || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        field.onChange(val === "" ? 0 : parseFloat(val));
                      }}
                    />
                  </FormControl>
                  <FormDescription>
                    Usa 0 para el tamaño base sin costo extra.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-[#5D4032]">
                {size ? "Guardar Cambios" : "Crear Tamaño"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
