"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { productSizeSchema } from "../schemas/product-size.schema";

const API_URL = process.env.API_URL || "http://localhost:4000/api";

async function getHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("INKARI_TOKEN")?.value;

  return {
    "Content-Type": "application/json",
    "Authorization": token ? `Bearer ${token}` : "",
  };
}

// ==========================================
// GET SIZES BY PRODUCT
// ==========================================
export async function getProductSizesAction(productId: number) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/products/${productId}/sizes`, {
      headers,
      cache: "no-store"
    });

    if (!res.ok) {
      console.error('Error fetching sizes:', res.status);
      return [];
    }
    return await res.json();
  } catch (error) {
    console.error("Error al obtener tamaños:", error);
    return [];
  }
}

// ==========================================
// CREATE SIZE
// ==========================================
export async function createProductSizeAction(productId: number, data: any) {
  const validationResult = productSizeSchema.safeParse(data);

  if (!validationResult.success) {
    return {
      success: false,
      error: validationResult.error.issues[0].message
    };
  }

  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/products/${productId}/sizes`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) {
      return {
        success: false,
        error: json.errors ? json.errors[0].msg : (json.message || "Error al crear tamaño")
      };
    }

    revalidatePath(`/admin/productos`); // Revalidamos productos por si acaso
    return { success: true, message: "Tamaño creado correctamente" };

  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión con el servidor" };
  }
}

// ==========================================
// UPDATE SIZE
// ==========================================
export async function updateProductSizeAction(id: number, data: any) {
  const validationResult = productSizeSchema.safeParse(data);

  if (!validationResult.success) {
    return {
      success: false,
      error: validationResult.error.issues[0].message
    };
  }

  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/products/sizes/${id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) {
      return { success: false, error: json.errors ? json.errors[0].msg : (json.message || "Error al actualizar") };
    }

    revalidatePath(`/admin/productos`);
    return { success: true, message: "Tamaño actualizado" };

  } catch (error) {
    return { success: false, error: "Error de conexión" };
  }
}

// ==========================================
// TOGGLE STATUS
// ==========================================
export async function toggleProductSizeStatusAction(id: number, isActive: boolean) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/products/sizes/${id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ isActive }),
    });

    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return { success: false, error: json.error || "Error al cambiar estado" };
    }

    revalidatePath(`/admin/productos`);
    return { success: true, message: "Estado actualizado" };
  } catch (error) {
    return { success: false, error: "Error de conexión" };
  }
}

// ==========================================
// DELETE SIZE
// ==========================================
export async function deleteProductSizeAction(id: number) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/products/sizes/${id}`, { method: "DELETE", headers });

    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return { success: false, error: json.error || "No se pudo eliminar" };
    }

    revalidatePath(`/admin/productos`);
    return { success: true, message: "Tamaño eliminado" };
  } catch (error) {
    return { success: false, error: "Error de conexión" };
  }
}
