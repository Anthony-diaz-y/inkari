import { z } from "zod";

export const customizationCategorySchema = z
  .object({
    name: z.string().min(2, "El nombre es obligatorio").max(100),
    description: z.string().optional(),
    selectionType: z.enum(["single", "multiple"]),
    maxSelections: z.preprocess(
      (v) => (v === "" || v === undefined || v === null ? null : Number(v)),
      z.number().int().min(1).nullable().optional()
    ),
    minSelections: z.coerce.number().int().min(0).default(0),
    isRequired: z.coerce.boolean().default(false),
    sortOrder: z.coerce.number().int().min(0).default(0),
    isActive: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    // Validación 1: Si es "multiple", maxSelections es obligatorio
    if (data.selectionType === "multiple" && (data.maxSelections === null || data.maxSelections === undefined)) {
      ctx.addIssue({
        code: "custom",
        path: ["maxSelections"],
        message: "El máximo de selecciones es obligatorio para opciones múltiples",
      });
    }

    // Validación 2: Si es "single", maxSelections debe ser null
    if (data.selectionType === "single" && data.maxSelections !== null && data.maxSelections !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["maxSelections"],
        message: "El máximo de selecciones no aplica para selección única",
      });
    }

    // Validación 3: Si es "single", minSelections solo puede ser 0 o 1
    if (data.selectionType === "single" && data.minSelections !== undefined && data.minSelections > 1) {
      ctx.addIssue({
        code: "custom",
        path: ["minSelections"],
        message: "Para selección única, el mínimo solo puede ser 0 o 1",
      });
    }

    // Validación 4: Si es "multiple", minSelections no puede ser mayor que maxSelections
    if (
      data.selectionType === "multiple" &&
      data.maxSelections !== null &&
      data.maxSelections !== undefined &&
      data.minSelections !== undefined &&
      data.minSelections > data.maxSelections
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["minSelections"],
        message: "El mínimo no puede ser mayor que el máximo",
      });
    }
  });

export type CustomizationCategorySchemaType = z.infer<typeof customizationCategorySchema>;