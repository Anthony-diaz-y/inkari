// src/modules/admin/actions/size.actions.ts
'use server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { sizeSchema } from '../schemas/size.schema';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getHeaders() {
  const cookieStore = await cookies();
  const token = cookieStore.get('INKARI_TOKEN')?.value;

  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  };
}

// GET /admin/sizes
export async function getSizesAction() {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/sizes`, { headers, cache: 'no-store' });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

// POST /admin/sizes
export async function createSizeAction(data: unknown) {
  const validation = sizeSchema.safeParse(data);
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message ?? 'Datos inválidos' };
  }

  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/sizes`, {
      method: 'POST',
      headers,
      body: JSON.stringify(validation.data),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: json.error || json.message || 'Error al crear tamaño' };
    }

    revalidatePath('/admin/tamanos');
    return { success: true, message: 'Tamaño creado correctamente' };
  } catch {
    return { success: false, error: 'Error de conexión' };
  }
}

// PUT /admin/sizes/:id
export async function updateSizeAction(id: number, data: unknown) {
  const validation = sizeSchema.partial().safeParse(data);
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message ?? 'Datos inválidos' };
  }

  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/sizes/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(validation.data),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: json.error || json.message || 'Error al actualizar tamaño' };
    }

    revalidatePath('/admin/tamanos');
    return { success: true, message: 'Tamaño actualizado' };
  } catch {
    return { success: false, error: 'Error de conexión' };
  }
}

// DELETE /admin/sizes/:id (soft delete -> isActive=false en backend)
export async function deleteSizeAction(id: number) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/sizes/${id}`, { method: 'DELETE', headers });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: json.error || json.message || 'No se pudo eliminar' };
    }

    revalidatePath('/admin/tamanos');
    return { success: true, message: json.message || 'Tamaño desactivado' };
  } catch {
    return { success: false, error: 'Error de conexión' };
  }
}

// DELETE /admin/sizes/:id/hard (hard delete)
export async function hardDeleteSizeAction(id: number) {
  try {
    const headers = await getHeaders();
    const res = await fetch(`${API_URL}/admin/sizes/${id}/hard`, { method: 'DELETE', headers });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: json.error || json.message || 'No se pudo eliminar' };
    }

    revalidatePath('/admin/tamanos');
    return { success: true, message: json.message || 'Tamaño eliminado' };
  } catch {
    return { success: false, error: 'Error de conexión' };
  }
}
