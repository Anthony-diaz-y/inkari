"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { productCustomizationSchema } from "../schemas/product-customization.schema";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function getHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get("INKARI_TOKEN")?.value;

  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
}

// ==========================================
// LISTADO (cards)
// GET /admin/customizations/products?search=
// ==========================================
export async function getCustomizableProductsAction(search?: string) {
  try {
    const headers = await getHeaders();
    const qs = search ? `?search=${encodeURIComponent(search)}` : "";
    const res = await fetch(`${API_URL}/admin/customizations/products${qs}`, {
      headers,
      cache: "no-store",
    });

    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    console.error(e);
    return [];
  }
}

// ==========================================
// DATA PARA MODAL (sync)
// ==========================================
export async function getAllSizesAction() {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/sizes`, { headers, cache: "no-store" });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getAllCustomizationCategoriesAction() {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/customizations/categories`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getProductSizesLinksAction(productId: number) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/products/${productId}/sizes`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function getProductCustomizationsLinksAction(productId: number) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/products/${productId}/customizations`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

// Eliminar TODA la configuración de personalización de un producto
export async function removeAllCustomizationsAction(productId: number) {
  try {
    const headers = await getHeaders();

    const res = await fetch(`${API_URL}/admin/products/${productId}/remove-all-customizations`, {
      method: "DELETE",
      headers,
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      return { success: false, error: json.error || "Error al eliminar personalización" };
    }

    revalidatePath("/admin/personalizados");
    return { success: true, message: json.message || "Personalización eliminada correctamente" };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Error de conexión" };
  }
}

// ==========================================
// SYNC SAVE
// - elimina lo desmarcado (DELETE link)
// - agrega lo nuevo (bulk-assign)
// ==========================================
export async function saveProductCustomizationSyncAction(data: unknown) {
  const parsed = productCustomizationSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { productId, sizeIds, customizationCategoryIds } = parsed.data;

  try {
    const headers = await getHeaders();

    // 1) Cargar vínculos actuales para calcular diffs
    const [currentSizes, currentCustomizations] = await Promise.all([
      getProductSizesLinksAction(productId),
      getProductCustomizationsLinksAction(productId),
    ]);

    // currentSizes: [{ id: productSizeId, sizeId?, size: { id } }]
    const currentSizeLinks = Array.isArray(currentSizes) ? currentSizes : [];
    const currentCustLinks = Array.isArray(currentCustomizations) ? currentCustomizations : [];

    const currentSizeIdSet = new Set<number>(
      currentSizeLinks
        .map((ps: any) => Number(ps.sizeId ?? ps.size?.id))
        .filter((x: any) => Number.isFinite(x))
    );

    const currentCatIdSet = new Set<number>(
      currentCustLinks
        .map((pc: any) => Number(pc.customizationCategoryId ?? pc.customizationCategory?.id))
        .filter((x: any) => Number.isFinite(x))
    );

    const nextSizeIdSet = new Set<number>(sizeIds.map(Number));
    const nextCatIdSet = new Set<number>(customizationCategoryIds.map(Number));

    // 2) Qué remover (estaba antes, ya no está)
    const sizeLinksToRemove = currentSizeLinks.filter((ps: any) => {
      const sid = Number(ps.sizeId ?? ps.size?.id);
      return Number.isFinite(sid) && !nextSizeIdSet.has(sid);
    });

    const customizationLinksToRemove = currentCustLinks.filter((pc: any) => {
      const cid = Number(pc.customizationCategoryId ?? pc.customizationCategory?.id);
      return Number.isFinite(cid) && !nextCatIdSet.has(cid);
    });

    // 3) Remover (DELETE por id del vínculo)
    await Promise.all([
      ...sizeLinksToRemove.map((ps: any) =>
        fetch(`${API_URL}/admin/products/sizes/${ps.id}`, { method: "DELETE", headers })
      ),
      ...customizationLinksToRemove.map((pc: any) =>
        fetch(`${API_URL}/admin/products/customizations/${pc.id}`, { method: "DELETE", headers })
      ),
    ]);

    // 4) Qué agregar (no existía antes)
    const sizeIdsToAdd = Array.from(nextSizeIdSet).filter((sid) => !currentSizeIdSet.has(sid));
    const catIdsToAdd = Array.from(nextCatIdSet).filter((cid) => !currentCatIdSet.has(cid));

    // 5) Agregar (bulk-assign para 1 producto)
    if (sizeIdsToAdd.length > 0 || catIdsToAdd.length > 0) {
      const res = await fetch(`${API_URL}/admin/customizations/bulk-assign`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          productIds: [productId],
          sizeIds: sizeIdsToAdd,
          customizationCategoryIds: catIdsToAdd,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: json.error || json.message || "Error al guardar personalización" };
      }
    }

    // Revalida la página de personalización (ajusta si tu ruta es otra)
    revalidatePath("/admin/personalizados");

    return { success: true, message: "Personalización guardada correctamente" };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Error de conexión" };
  }

}
// ==========================================
// CLIENTE: Obtener producto con opciones de personalización
// GET /products/:productId/customize (sin /admin)
// ==========================================
export async function getProductWithCustomizationForClientAction(productId: number) {
  try {
    const res = await fetch(`${API_URL}/public/products/${productId}/customize`, {  // ← AGREGAR /public
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return { success: false, error: json.error || "Error al obtener producto" };
    }

    const data = await res.json();
    return { success: true, data };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Error de conexión" };
  }
}
