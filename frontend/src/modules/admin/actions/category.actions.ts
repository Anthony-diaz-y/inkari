"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { categorySchema } from "../schemas/category.schema";

const API_URL = process.env.API_URL || "http://localhost:4000/api";

// Obtiene los headers necesarios, incluyendo el token si existe.
// Si isMultipart es true, no agregamos Content-Type para que fetch lo maneje.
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

// Obtener todas las categorías
export async function getCategoriesAction() {
  try {
    const headers = await getHeaders();
    
    const res = await fetch(`${API_URL}/admin/categories`, { 
      headers,
      cache: "no-store" 
    });

    if (!res.ok) return [];

    const data = await res.json();
    return data; 
  } catch (error) {
    console.error("Error al obtener categorías:", error);
    return [];
  }
}

// Crear nueva categoría
// Acepta un objeto que puede contener un archivo en la propiedad 'image'
export async function createCategoryAction(data: any) { 
  // Validamos los datos básicos, ignorando temporalmente la imagen si es un archivo
  const payloadForValidation = {
    ...data,
    image: undefined 
  };
  
  // Si usas validación estricta con Zod, aquí podrías tener problemas si espera un string
  categorySchema.safeParse(payloadForValidation);
  
  // Preparamos el FormData para enviar al backend
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("description", data.description || "");
  
  // Solo adjuntamos el archivo si realmente es un objeto File
  if (data.image instanceof File) {
    formData.append("file", data.image);
  }

  try {
    // Pedimos headers para multipart (sin Content-Type manual)
    const headers = await getHeaders(true); 

    const res = await fetch(`${API_URL}/admin/categories`, {
      method: "POST",
      headers,
      body: formData,
    });

    const json = await res.json();

    if (!res.ok) { 
      return { success: false, error: json.error || json.message || "Error al crear categoría" };
    }

    revalidatePath("/admin/categorias"); 
    return { success: true, message: "Categoría creada correctamente" };

  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión con el servidor" };
  }
}

// Actualizar una categoría existente
export async function updateCategoryAction(id: number, data: any) {
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("description", data.description || "");

  // Si viene un archivo nuevo, lo adjuntamos. Si es string (URL), el backend suele mantener la anterior.
  if (data.image instanceof File) {
    formData.append("file", data.image);
  }

  try {
    const headers = await getHeaders(true);

    const res = await fetch(`${API_URL}/admin/categories/${id}`, {
      method: "PUT",
      headers,
      body: formData,
    });

    const json = await res.json();

    if (!res.ok) {
      return { success: false, error: json.error || json.message || "Error al actualizar" };
    }

    revalidatePath("/admin/categorias");
    return { success: true, message: "Categoría actualizada" };

  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión" };
  }
}

// Eliminar categoría
export async function deleteCategoryAction(id: number) {
  try {
    const headers = await getHeaders();

    const res = await fetch(`${API_URL}/admin/categories/${id}`, {
      method: "DELETE",
      headers,
    });

    if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        return { success: false, error: json.error || "No se pudo eliminar" };
    }

    revalidatePath("/admin/categorias");
    return { success: true, message: "Categoría eliminada" };

  } catch (error) {
    return { success: false, error: "Error de conexión" };
  }
}

// Cambiar estado (activar/desactivar)
export async function toggleCategoryStatusAction(id: number, isActive: boolean) {
  try {
    const headers = await getHeaders();

    const res = await fetch(`${API_URL}/admin/categories/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ isActive }),
    });
    
    if(!res.ok) {
        return { success: false, error: "Error al cambiar estado" };
    }

    revalidatePath("/admin/categorias");
    return { success: true };
  } catch (error) {
    return { success: false, error: "Error de conexión" };
  }
}