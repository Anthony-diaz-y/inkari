"use server";

import { cookies } from "next/headers";

export async function authenticateWithGoogle(token: string) {
  const url = `${process.env.API_URL}/auth/google`;

  try {
    const req = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token }),
    });

    if (!req.ok) {
      const json = await req.json();
      return {
        success: false,
        error: json.error || "Error al iniciar sesión con Google",
      };
    }

    const jwtToken = await req.json();

    // Establecer cookie de sesión
    (await cookies()).set({
      name: "INKARI_TOKEN",
      value: jwtToken,
      httpOnly: true,
      path: "/",
    });

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error("Error en Google Login:", error);
    return {
      success: false,
      error: "Error al conectar con el servidor",
    };
  }
}
