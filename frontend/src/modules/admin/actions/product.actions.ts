"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

const API_URL = process.env.API_URL || "http://localhost:4000/api";

// ✅ Obtiene los headers necesarios, incluyendo el token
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

// ✅ Obtener todos los productos
export async function getProductsAction() {
  try {
    const headers = await getHeaders();
    
    const res = await fetch(`${API_URL}/admin/products`, { 
      headers,
      cache: "no-store" 
    });

    if (!res.ok) {
      console.error('Error fetching products:', res.status, res.statusText);
      return [];
    }

    const data = await res.json();
    return data; 
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return [];
  }
}

// ✅ Crear nuevo producto
export async function createProductAction(data: any) { 
  const formData = new FormData();
  
  formData.append("name", data.name);
  formData.append("description", data.description || "");
  formData.append("basePrice", data.price?.toString() || data.basePrice?.toString() || "0");
  formData.append("stock", data.stock?.toString() || "0");
  formData.append("categoryId", data.category?.toString() || data.categoryId?.toString() || "0");
  
  // Solo adjuntamos el archivo si realmente es un objeto File
  if (data.image instanceof File) {
    formData.append("file", data.image);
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
    return { success: true, message: "Producto creado correctamente", data: json };

  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión con el servidor" };
  }
}

// ✅ Actualizar producto existente
export async function updateProductAction(id: number, data: any) {
  const formData = new FormData();
  
  formData.append("name", data.name);
  formData.append("description", data.description || "");
  formData.append("basePrice", data.price?.toString() || data.basePrice?.toString() || "0");
  formData.append("stock", data.stock?.toString() || "0");
  formData.append("categoryId", data.category?.toString() || data.categoryId?.toString() || "0");
  formData.append("isActive", (data.isActive ?? true).toString());

  // Si viene un archivo nuevo, lo adjuntamos
  if (data.image instanceof File) {
    formData.append("file", data.image);
  } else if (typeof data.image === 'string') {
    // Si es una URL string, la enviamos como campo normal
    formData.append("image", data.image);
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
      return { 
        success: false, 
        error: json.error || json.message || "Error al actualizar producto" 
      };
    }

    revalidatePath("/admin/productos");
    return { success: true, message: "Producto actualizado correctamente", data: json };

  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión" };
  }
}

// ✅ Eliminar producto
export async function deleteProductAction(id: number) {
  try {
    const headers = await getHeaders();

    const res = await fetch(`${API_URL}/admin/products/${id}`, {
      method: "DELETE",
      headers,
    });

    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return { 
        success: false, 
        error: json.error || "No se pudo eliminar el producto" 
      };
    }

    revalidatePath("/admin/productos");
    return { success: true, message: "Producto eliminado correctamente" };

  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión" };
  }
}

// ✅ Cambiar estado activo del producto
export async function toggleProductStatusAction(id: number, isActive: boolean) {
  try {
    const headers = await getHeaders();

    const res = await fetch(`${API_URL}/admin/products/${id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ isActive }),
    });
    
    if (!res.ok) {
      return { success: false, error: "Error al cambiar estado del producto" };
    }

    revalidatePath("/admin/productos");
    return { success: true, message: "Estado actualizado correctamente" };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Error de conexión" };
  }
}
