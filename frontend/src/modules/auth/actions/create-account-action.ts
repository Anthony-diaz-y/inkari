"use server";

import { RegisterSchema } from "../schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function register(formData: FormData) {
  const registerData = {
    email: formData.get("email"),
    name: formData.get("name"),
    dni: formData.get("dni"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    password_confirmation: formData.get("password_confirmation"),
  };

  // 1. Validar formato con Zod
  const registerParsed = RegisterSchema.safeParse(registerData);

  if (!registerParsed.success) {
    const errors = registerParsed.error.issues.map(issue => issue.message);
    return { 
        errors,
        success: "" 
    };
  }

  // 2. Enviar al Backend (Con Try/Catch y validación estricta)
  try {
      const url = `${process.env.API_URL}/auth/create-account`;
      const req = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: registerParsed.data.name,
          dni: registerParsed.data.dni,
          phone: registerParsed.data.phone,
          password: registerParsed.data.password,
          email: registerParsed.data.email,
        }),
      });

      const json = await req.json();

      //Usamos !req.ok para atrapar errores 400, 401, 409, 500
      if (!req.ok) {
        const error = json.message || "Error al crear la cuenta";
        return {
          errors: [error],
          success: "",
        };
      }

      // Si llegamos aquí, es un 200 OK
      const success = "Cuenta creada correctamente, por favor confirma tu email.";
      return {
        errors: [],
        success,
      };

  } catch (error) {
      console.log(error);
      return {
          errors: ["Error de conexión con el servidor"],
          success: ""
      }
  }
}