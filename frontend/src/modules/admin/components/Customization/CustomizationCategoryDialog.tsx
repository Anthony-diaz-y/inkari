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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import {
  customizationCategorySchema,
  type CustomizationCategorySchemaType,
} from "../../schemas/customization-category.schema";
import type { CustomizationCategory } from "../../types/customization.types";

interface CustomizationCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CustomizationCategorySchemaType) => Promise<boolean>;
  category?: CustomizationCategory | null;
}

type FormValues = CustomizationCategorySchemaType;

export function CustomizationCategoryDialog({
  open,
  onOpenChange,
  onSubmit,
  category,
}: CustomizationCategoryDialogProps) {
  const isEdit = !!category;

  const form = useForm<FormValues>({
    resolver: zodResolver(customizationCategorySchema) as any,
    defaultValues: {
      name: "",
      description: "",
      selectionType: "single",
      maxSelections: null,
      minSelections: 0,
      isRequired: false,
      sortOrder: 0,
    },
  });

  const selectionType = form.watch("selectionType");
  const isRequired = form.watch("isRequired");

  useEffect(() => {
    if (category) {
      form.reset({
        name: category.name,
        description: category.description || "",
        selectionType: category.selectionType,
        maxSelections: category.maxSelections,
        minSelections: category.minSelections,
        isRequired: category.isRequired,
        sortOrder: category.sortOrder,
        isActive: category.isActive,
      });
    } else {
      form.reset({
        name: "",
        description: "",
        selectionType: "single",
        maxSelections: null,
        minSelections: 0,
        isRequired: false,
        sortOrder: 0,
        isActive: true,
      });
    }
  }, [category, form]);

  // Sincronizar minSelections con isRequired automáticamente
  useEffect(() => {
    if (selectionType === "single") {
      // Para single: isRequired controla automáticamente minSelections
      form.setValue("minSelections", isRequired ? 1 : 0);
    } else {
      // Para multiple: si isRequired es false, minSelections debe ser 0
      if (!isRequired) {
        form.setValue("minSelections", 0);
      } else {
        // Si isRequired es true y minSelections es 0, lo ponemos en 1
        const currentMin = form.getValues("minSelections");
        if (currentMin === 0) {
          form.setValue("minSelections", 1);
        }
      }
    }
  }, [isRequired, selectionType, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Editar Categoría" : "Nueva Categoría"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(async (data: any) => {
              // Asegurar que maxSelections sea null para single antes de enviar
              const dataToSubmit = {
                ...data,
                maxSelections: data.selectionType === "single" ? null : data.maxSelections,
              };
              
              const success = await onSubmit(dataToSubmit as CustomizationCategorySchemaType);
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
                    <Input placeholder="Ej: Tipo de Leche" {...field} />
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
                      placeholder="Ej: Selecciona el tipo de leche..."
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
              name="selectionType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Selección *</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val);

                      // Si cambia a "single": maxSelections = null
                      if (val === "single") {
                        form.setValue("maxSelections", null);
                      }

                      // Si cambia a "multiple": dar valor inicial a maxSelections
                      if (val === "multiple") {
                        const currentMax = form.getValues("maxSelections");
                        if (currentMax == null) {
                          form.setValue("maxSelections", 5);
                        }
                      }
                    }}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona..." />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      <SelectItem value="single">Una opción</SelectItem>
                      <SelectItem value="multiple">Múltiples opciones</SelectItem>
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Checkbox ¿Es obligatorio? */}
            <FormField
              control={form.control}
              name="isRequired"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="cursor-pointer">
                      ¿Es obligatorio?
                    </FormLabel>
                    <p className="text-xs text-muted-foreground">
                      {selectionType === "single" 
                        ? "Si está marcado, el cliente debe elegir obligatoriamente una opción"
                        : "Si está marcado, el cliente debe elegir al menos el mínimo de opciones"}
                    </p>
                  </div>
                </FormItem>
              )}
            />

            {/* Mínimo de Selecciones - Solo editable para MULTIPLE cuando isRequired = true */}
            {selectionType === "multiple" && isRequired && (
              <FormField
                control={form.control}
                name="minSelections"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mínimo de Selecciones *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        placeholder="1"
                        value={field.value}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          field.onChange(val < 1 ? 1 : val);
                        }}
                        onBlur={field.onBlur}
                        name={field.name}
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground mt-1">
                      Cantidad mínima de opciones que el cliente debe seleccionar
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Máximo de Selecciones - Solo visible en modo "multiple" */}
            {selectionType === "multiple" && (
              <FormField
                control={form.control}
                name="maxSelections"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Máximo de Selecciones *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        placeholder="Ej: 5"
                        value={field.value ?? ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === "" ? null : parseInt(val) || null);
                        }}
                        onBlur={field.onBlur}
                        name={field.name}
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground mt-1">
                      Cantidad máxima de opciones que el cliente puede seleccionar
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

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