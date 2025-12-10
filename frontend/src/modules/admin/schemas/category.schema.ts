import * as z from "zod";

// 1. Quitamos el tipado explícito. Dejamos que Zod sea libre.
export const categorySchema = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(100, "El nombre es muy largo"),

  description: z
    .string()
    .max(500, "La descripción no puede exceder 500 caracteres")
    .optional()
    .or(z.literal("")), // Acepta vacío o undefined

  image: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine((val) => !val || z.string().url().safeParse(val).success, {
        message: "Debe ser una URL válida"
    }),

  // El .default(true) es clave aquí
  isActive: z.boolean().default(true),
});

// Creamos el tipo TypeScript basado en el esquema de Zod
// Copia esta línea tal cual:
export type CategorySchemaType = z.infer<typeof categorySchema>;