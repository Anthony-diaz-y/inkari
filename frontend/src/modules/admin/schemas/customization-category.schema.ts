import { z } from "zod";

export const customizationCategorySchema = z
  .object({
    name: z.string().min(2, "El nombre es obligatorio").max(100),
    description: z.string().optional(),
    selectionType: z.enum(["single", "multiple"]),
    maxSelections: z.preprocess(
      (v) => (v === "" || v === undefined ? null : Number(v)),
      z.number().int().min(1).nullable().optional()
    ),
    minSelections: z.coerce.number().int().min(0).default(0),
    isRequired: z.coerce.boolean().default(false),
    sortOrder: z.coerce.number().int().min(0).default(0),
    isActive: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.selectionType === "multiple" && !data.maxSelections) {
      ctx.addIssue({
        code: "custom",
        path: ["maxSelections"],
        message: "maxSelections es obligatorio si selectionType es multiple",
      });
    }
    if (data.selectionType === "single") {
      // En single normalmente maxSelections debe ser null
      // (si quieres forzarlo, aquí podrías validar también)
    }
  });

export type CustomizationCategorySchemaType = z.infer<typeof customizationCategorySchema>;
