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
    password: formData.get("password"),
    password_confirmation: formData.get("password_confirmation"),
  };

  // validar
  const register = RegisterSchema.safeParse(registerData);

  if (!register.success) {
    const errors = ["Por favor verifica los datos ingresados"];
    return { errors };
  }
  console.log(" URL API: ", process.env.API_URL);

  const url = `${process.env.API_URL}/auth/create-account`;
  const req = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: register.data.name,
      password: register.data.password,
      email: register.data.email,
    }),
  });

  const json = await req.json();
  if (req.status === 409) {
    const error = json.message || "Error al crear la cuenta";

    return {
      errors: [error],
      success: "",
    };
  }

  const success = "Cuenta creada correctamente, por favor confirma tu email.";

  return {
    errors: [],
    success,
  };
}
