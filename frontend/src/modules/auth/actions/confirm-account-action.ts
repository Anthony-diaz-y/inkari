"use server";

import { TokenSchema } from "../schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function confirmAccount(
  token: string,
  // prevState a veces no es necesario si lo llamas directo desde un onComplete,
  // pero lo dejamos por si usas useFormState.
  prevState: ActionStateType 
) {
  console.log("desde confirm action");

  // 1. Validación de Zod
  const confirmToken = TokenSchema.safeParse(token);
  if (!confirmToken.success) {
    return {
      errors: confirmToken.error.issues.map((issue) => issue.message),
      success: "",
    };
  }

  // 2. EL TRY/CATCH OBLIGATORIO PARA FETCH
  try {
      const url = `${process.env.API_URL}/auth/confirm-account`;
      
      const req = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: confirmToken.data,
        }),
      });

      const json = await req.json();

      // Manejo de error que devuelve el backend (ej: 400, 401, 404)
      if (!req.ok) {
        const error = json.message || "Hubo un error al confirmar la cuenta.";
        return {
          errors: [error],
          success: "",
        };
      }

      // Éxito
      const success = json.message || "Cuenta confirmada correctamente.";
      return {
        errors: [],
        success,
      };

  } catch (error) {
      // 3. AQUÍ CAEMOS SI EL BACKEND ESTÁ APAGADO O NO HAY INTERNET
      console.log("Error en el Server Action:", error);
      return {
          errors: ["Error de conexión con el servidor. Intenta más tarde."],
          success: ""
      };
  }
}