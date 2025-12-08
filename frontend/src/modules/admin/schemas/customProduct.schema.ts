// import * as z from "zod";
// import { CustomProductFormValues } from "../types/customProduct.types";

// export const customProductSchema: z.ZodType<CustomProductFormValues> = z.object({
//   name: z
//     .string()
//     .min(3, "El nombre debe tener al menos 3 caracteres")
//     .max(100),
//   customer: z
//     .string()
//     .min(2, "El nombre del cliente debe tener al menos 2 caracteres")
//     .max(100),
//   description: z
//     .string()
//     .min(10, "La descripción debe tener al menos 10 caracteres")
//     .max(500)
//     .optional(),
//   status: z.enum(["Activo", "Pendiente", "Inactivo"]),
//   price: z.coerce.number().min(0, "El precio no puede ser negativo").optional(),
//   notes: z.string().max(1000).optional(),
// });

