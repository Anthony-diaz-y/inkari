"use server";

import { cookies } from "next/headers";

const API_URL = process.env.API_URL || "http://localhost:4000/api";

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

export async function updateUser(userId: number, data: { 
  name?: string; 
  password?: string;
  phone?: string;
  address?: string;
}) {
  try {
    const headers = await getHeaders();
    const url = `${API_URL}/admin/users/${userId}`;

    const updateData: Record<string, string> = {};
    
    if (data.name?.trim()) {
      updateData.name = data.name.trim();
    }
    
    if (data.password?.trim()) {
      updateData.password = data.password;
    }
    
    if (data.phone?.trim()) {
      updateData.phone = data.phone.trim();
    }
    
    if (data.address?.trim()) {
      updateData.address = data.address.trim();
    }

    const res = await fetch(url, {
      method: "PUT",
      headers,
      body: JSON.stringify(updateData),
      cache: "no-store",
    });

    if (!res.ok) {
      let errorMessage = `Error al actualizar usuario (${res.status})`;
      
      try {
        const body = await res.text();
        try {
          const jsonBody = JSON.parse(body);
          errorMessage = jsonBody.message || jsonBody.error || jsonBody.details || errorMessage;
        } catch {
          if (body && body.length < 500 && !body.includes("<!DOCTYPE")) {
            errorMessage = body;
          }
        }
      } catch {
        // Usar mensaje por defecto si hay error al parsear
      }
      throw new Error(errorMessage);
    }

    return await res.json();
  } catch (error: any) {
    if (error.message) {
      throw error;
    }
    throw new Error(error?.message || "Error al actualizar el usuario");
  }
}
