"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { productSchema } from "../schemas/product.schema";

const API_URL = process.env.API_URL || "http://localhost:4000/api";

// ✅ Helpers de Headers
async function getHeaders(isMultipart = false) {
  const cookieStore = await cookies();
  const token = cookieStore.get("INKARI_TOKEN")?.value;

  const headers: Record<string, string> = {
    "Authorization": token ? `Bearer ${token}` : "",
  };

  if (!isMultipart) {
    headers["Content-Type"] = "application/json";
  }

  return headers;
}

// ==========================================
// GET PRODUCTS
// ==========================================
export async function getProductsAction() {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/products`, { 
      headers,
      cache: "no-store" 
    });

    if (!res.ok) {
      console.error('Error fetching products:', res.status);
      return [];
    }
    return await res.json();
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return [];
  }
}

// ==========================================
// CREATE PRODUCT
// ==========================================
export async function createProductAction(data: any) { 
  // 1. ESTRATEGIA DE VALIDACIÓN SEGURA:
  // Excluimos la imagen de la validación de Zod para evitar problemas con objetos File en el server
  const payloadForValidation = { ...data, image: undefined };
  
  // Validamos solo los campos de texto/números
  const validationResult = productSchema.safeParse(payloadForValidation);

  if (!validationResult.success) {
      return { 
          success: false, 
          error: validationResult.error.issues[0].message 
      };
  }

  // 2. Construcción del FormData
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("description", data.description || "");
  formData.append("basePrice", data.price?.toString() || data.basePrice?.toString() || "0");
  formData.append("stock", data.stock?.toString() || "0");
  formData.append("categoryId", data.category?.toString() || data.categoryId?.toString() || "0");
  
  // ✅ CLAVE: Adjuntamos la imagen al FormData directamente sin pasar por Zod
  if (data.image instanceof File) {
    // IMPORTANTE: Asegúrate de que tu backend espera el campo "image" (como vimos en tu router)
    formData.append("image", data.image);
  }

  try {
    const headers = await getHeaders(true); 

    const res = await fetch(`${API_URL}/admin/products`, {
      method: "POST",
      headers,
      body: formData,
    });

    const json = await res.json();

    if (!res.ok) {
      return { 
        success: false, 
        error: json.error || json.message || "Error al crear producto" 
      };
    }

    revalidatePath("/admin/productos"); 
    return { success: true, message: "Producto creado correctamente" };

  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión con el servidor" };
  }
}

// ==========================================
// UPDATE PRODUCT
// ==========================================
export async function updateProductAction(id: number, data: any) {
  // Misma estrategia: validamos todo menos la imagen
  const payloadForValidation = { ...data, image: undefined };
  const validationResult = productSchema.safeParse(payloadForValidation);

  if (!validationResult.success) {
      return { 
          success: false, 
          error: validationResult.error.issues[0].message 
      };
  }

  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("description", data.description || "");
  formData.append("basePrice", data.price?.toString() || data.basePrice?.toString() || "0");
  formData.append("stock", data.stock?.toString() || "0");
  formData.append("categoryId", data.category?.toString() || data.categoryId?.toString() || "0");
  formData.append("isActive", String(data.isActive ?? true));

  // Manejo de imagen en actualización
  if (data.image instanceof File) {
    formData.append("image", data.image);
  } else if (typeof data.image === 'string') {
    // Si es URL string, no necesitamos enviarla como archivo, el backend mantiene la actual
    // o puedes enviarla como texto si tu backend lo usa para algo.
  }

  try {
    const headers = await getHeaders(true);

    const res = await fetch(`${API_URL}/admin/products/${id}`, {
      method: "PUT",
      headers,
      body: formData,
    });

    const json = await res.json();

    if (!res.ok) {
      return { success: false, error: json.error || "Error al actualizar" };
    }

    revalidatePath("/admin/productos");
    return { success: true, message: "Producto actualizado" };

  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión" };
  }
}

// ... Resto de acciones (delete, toggle) se mantienen igual
export async function deleteProductAction(id: number) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/products/${id}`, { method: "DELETE", headers });
    if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        return { success: false, error: json.error || "No se pudo eliminar" };
    }
    revalidatePath("/admin/productos");
    return { success: true, message: "Producto eliminado" };
  } catch (error) {
    return { success: false, error: "Error de conexión" };
  }
}

export async function toggleProductStatusAction(id: number, isActive: boolean) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/products/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ isActive }),
    });
    if(!res.ok) return { success: false, error: "Error al cambiar estado" };
    revalidatePath("/admin/productos");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Error de conexión" };
  }
}