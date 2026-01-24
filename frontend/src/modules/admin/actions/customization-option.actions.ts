"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

const API_URL = process.env.API_URL || "http://localhost:4000/api";

async function getHeaders(isMultipart = false) {
  const cookieStore = await cookies();
  const token = cookieStore.get("INKARI_TOKEN")?.value;

  const headers: Record<string, string> = {
    Authorization: token ? `Bearer ${token}` : "",
  };

  if (!isMultipart) headers["Content-Type"] = "application/json";
  return headers;
}

// GET /api/admin/customizations/categories/:categoryId/options
export async function getCustomizationOptionsByCategoryAction(categoryId: number) {
  try {
    const headers = await getHeaders();
    const res = await fetch(
      `${API_URL}/admin/customizations/categories/${categoryId}/options`,
      { headers, cache: "no-store" }
    );

    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    console.error("Error al obtener opciones:", error);
    return [];
  }
}

// POST /api/admin/customizations/categories/:categoryId/options
export async function createCustomizationOptionAction(categoryId: number, data: any) {
  try {
    const headers = await getHeaders();
    const res = await fetch(
      `${API_URL}/admin/customizations/categories/${categoryId}/options`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: data.name,
          description: data.description || null,
          priceModifier: data.priceModifier ?? 0,
          sortOrder: data.sortOrder ?? 0,
        }),
      }
    );

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      return { success: false, error: json.error || json.message || "Error al crear opción" };
    }

    revalidatePath("/admin/opcionespersonalizados");
    return { success: true, message: "Opción creada" };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión con el servidor" };
  }
}

// PUT /api/admin/customizations/options/:id
export async function updateCustomizationOptionAction(optionId: number, data: any) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/customizations/options/${optionId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        name: data.name,
        description: data.description || null,
        priceModifier: data.priceModifier ?? 0,
        sortOrder: data.sortOrder ?? 0,
        isActive: data.isActive,
      }),
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      return { success: false, error: json.error || json.message || "Error al actualizar opción" };
    }

    revalidatePath("/admin/opcionespersonalizados");
    return { success: true, message: "Opción actualizada" };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión" };
  }
}

// DELETE /api/admin/customizations/options/:id
export async function deleteCustomizationOptionAction(optionId: number) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/customizations/options/${optionId}`, {
      method: "DELETE",
      headers,
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      return { success: false, error: json.error || json.message || "No se pudo eliminar" };
    }

    revalidatePath("/admin/opcionespersonalizados");
    return { success: true, message: "Opción eliminada" };
  } catch (error) {
    return { success: false, error: "Error de conexión" };
  }
}

// Toggle (usa el mismo PUT)
export async function toggleCustomizationOptionStatusAction(optionId: number, isActive: boolean) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/customizations/options/${optionId}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ isActive }),
    });

    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return { success: false, error: json.error || "Error al cambiar estado" };
    }

    revalidatePath("/admin/opcionespersonalizados");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Error de conexión" };
  }
}
