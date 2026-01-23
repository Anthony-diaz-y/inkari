"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

import {
  customizationOptionSchema,
  type CustomizationOptionSchemaType,
} from "../../schemas/customization-option.schema";
import type { CustomizationOption } from "../../types/customization.types";

interface CustomizationOptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CustomizationOptionSchemaType) => Promise<boolean>;
  option?: CustomizationOption | null;
  categoryName?: string;
}

type FormValues = CustomizationOptionSchemaType;

export function CustomizationOptionDialog({
  open,
  onOpenChange,
  onSubmit,
  option,
  categoryName,
}: CustomizationOptionDialogProps) {
  const isEdit = !!option;

  const form = useForm<FormValues>({
    resolver: zodResolver(customizationOptionSchema) as any,
    defaultValues: {
      name: "",
      description: "",
      priceModifier: 0,
      sortOrder: 0,
    },
  });

  useEffect(() => {
    if (option) {
      form.reset({
        name: option.name,
        description: option.description || "",
        priceModifier: Number(option.priceModifier),
        sortOrder: option.sortOrder,
      });
    } else {
      form.reset({
        name: "",
        description: "",
        priceModifier: 0,
        sortOrder: 0,
      });
    }
  }, [option, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Editar Opción" : "Nueva Opción"}
            {categoryName && (
              <span className="text-sm font-normal text-muted-foreground ml-2">
                ({categoryName})
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(async (data: any) => {
              const success = await onSubmit(data as CustomizationOptionSchemaType);
              if (success) {
                onOpenChange(false);
                form.reset();
              }
            })}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Leche de Almendras" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="(Opcional)"
                      {...field}
                      value={field.value || ""}
                    />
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
                  <FormLabel>Modificador de Precio (S/.)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min={0}
                      placeholder="0.00"
                      value={field.value}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      onBlur={field.onBlur}
                      name={field.name}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sortOrder"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Orden</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={field.value}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      onBlur={field.onBlur}
                      name={field.name}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? "Guardando..."
                  : isEdit
                  ? "Actualizar"
                  : "Crear"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
