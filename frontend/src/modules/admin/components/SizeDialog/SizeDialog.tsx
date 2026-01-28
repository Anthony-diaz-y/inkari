"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

import type { Size, SizeFormValues } from "../../types/size.types";
import { sizeSchema } from "../../schemas/size.schema";

interface SizeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  size: Size | null;
  onSave: (data: any) => Promise<void>;
}

export function SizeDialog({ open, onOpenChange, size, onSave }: SizeDialogProps) {
  const form = useForm<SizeFormValues>({
    resolver: zodResolver(sizeSchema) as any,
    defaultValues: {
      name: "",
      description: "",
      volume: "",
      basePriceModifier: 0,
      sortOrder: 0,
      isActive: true,
    },
  });

  useEffect(() => {
    if (size) {
      form.reset({
        name: size.name,
        description: size.description ?? "",
        volume: size.volume ?? "",
        basePriceModifier: Number(size.basePriceModifier ?? 0),
        sortOrder: Number(size.sortOrder ?? 0),
        isActive: Boolean(size.isActive),
      });
    } else {
      form.reset({
        name: "",
        description: "",
        volume: "",
        basePriceModifier: 0,
        sortOrder: 0,
        isActive: true,
      });
    }
  }, [size, form, open]);

  const onSubmit = async (data: SizeFormValues) => {
    const payload: any = { ...data };
    if (size) payload.id = size.id;
    await onSave(payload);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{size ? "Editar Tamaño" : "Nuevo Tamaño"}</DialogTitle>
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
                    <Input placeholder="Ej: Pequeño, Mediano, Grande" {...field} />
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
                    <Input placeholder="Describe este tamaño..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="volume"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Volumen</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: 12 oz (355 ml)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="basePriceModifier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Precio Extra (S/)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.10"
                        value={field.value as any}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === "" ? 0 : parseFloat(val));
                        }}
                      />
                    </FormControl>
                    <FormDescription>Usa 0 para el tamaño base.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="sortOrder"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Orden de Visualización</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="1"
                        value={field.value as any}
                        onChange={(e) => {
                          const val = e.target.value;
                          field.onChange(val === "" ? 0 : parseInt(val, 10));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado</FormLabel>
                    <FormControl>
                      <div className="flex items-center gap-4 pt-2">
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="radio"
                            checked={field.value === true}
                            onChange={() => field.onChange(true)}
                          />
                          Activo
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="radio"
                            checked={field.value === false}
                            onChange={() => field.onChange(false)}
                          />
                          Inactivo
                        </label>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" className="">
                {size ? "Guardar Cambios" : "Crear Tamaño"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
