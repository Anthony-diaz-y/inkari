"use server";

import { cookies } from "next/headers";
import { UserSchema } from "@/modules/auth/schemas";

async function getHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("INKARI_TOKEN")?.value;

  if (!token) {
    throw new Error("No hay token de autenticación");
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export async function getCurrentUserAction() {
  try {
    const headers = await getHeaders();
    
    // Primero obtener el usuario básico para obtener el ID y el rol
    const basicUrl = `${process.env.API_URL}/auth/user`;
    const basicReq = await fetch(basicUrl, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!basicReq.ok) {
      return { success: false, user: null, error: "Error al obtener usuario" };
    }

    const basicUserData = await basicReq.json();

    if (basicUserData.error) {
      return { success: false, user: null, error: basicUserData.error };
    }

    let userData = basicUserData;

    if (basicUserData.role === "admin" && basicUserData.id) {
      try {
        const baseUrl = process.env.API_URL || "http://localhost:4000/api";
        const adminUrl = `${baseUrl}/admin/users/${basicUserData.id}`;
        const adminReq = await fetch(adminUrl, {
          method: "GET",
          headers,
          cache: "no-store",
        });

        if (adminReq.ok) {
          userData = await adminReq.json();
        }
      } catch {
        // Continuar con datos básicos si falla el endpoint de admin
      }
    }

    // Normalizar birthYear -> birthyear
    const normalizedUserData: any = {
      ...userData,
    };

    if (userData.birthYear !== undefined && normalizedUserData.birthyear === undefined) {
      normalizedUserData.birthyear = userData.birthYear;
      delete normalizedUserData.birthYear;
    }

    // Normalizar campos null o vacíos a undefined
    if (normalizedUserData.dni === null || normalizedUserData.dni === "") {
      normalizedUserData.dni = undefined;
    }
    if (normalizedUserData.phone === null || normalizedUserData.phone === "") {
      normalizedUserData.phone = undefined;
    }
    if (normalizedUserData.address === null || normalizedUserData.address === "") {
      normalizedUserData.address = undefined;
    }
    if (normalizedUserData.birthyear === null) {
      normalizedUserData.birthyear = undefined;
    }
    if (normalizedUserData.status === null || normalizedUserData.status === "") {
      normalizedUserData.status = undefined;
    }

    const hasConfirmedProp = Object.prototype.hasOwnProperty.call(
      normalizedUserData,
      "confirmed"
    );

    const confirmedValue = hasConfirmedProp
      ? normalizedUserData.confirmed !== undefined ? normalizedUserData.confirmed : undefined
      : normalizedUserData.status === "active";

    normalizedUserData.confirmed = Boolean(confirmedValue);

    const result = UserSchema.safeParse(normalizedUserData);

    if (!result.success) {
      return {
        success: false,
        user: null,
        error: "Datos de usuario inválidos",
      };
    }

    return { success: true, user: result.data, error: null };
  } catch (error) {
    return { success: false, user: null, error: "Error al obtener usuario" };
  }
}
