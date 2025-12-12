import * as z from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(100, "El nombre es muy largo"),
  
  description: z
    .string()
    .min(10, "La descripción debe tener al menos 10 caracteres")
    .max(500, "La descripción es muy larga"),
  
  category: z
    .string()
    .min(1, "Selecciona una categoría"), // El Select devuelve el ID como string
  
  price: z.coerce
    .number()
    .min(0.01, "El precio debe ser mayor a 0"),
  
  stock: z.coerce
    .number()
    .int()
    .min(0, "El stock no puede ser negativo"),
  
  //Aceptamos string (URL) O File (nuevo archivo) O null/undefined
  image: z.union([
    z.string(), 
    z.any(), // Permitimos 'any' para capturar el objeto File sin errores de Zod en el cliente
    z.instanceof(File)
  ]).optional(),

  isActive: z.boolean().default(true),
});

export type ProductSchemaType = z.infer<typeof productSchema>;