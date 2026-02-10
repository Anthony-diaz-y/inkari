'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getHeaders(isMultipart = false) {
	const cookieStore = await cookies();
	const token = cookieStore.get('INKARI_TOKEN')?.value;

	const headers: Record<string, string> = {
		Authorization: token ? `Bearer ${token}` : '',
	};

	if (!isMultipart) headers['Content-Type'] = 'application/json';
	return headers;
}

// GET /api/admin/customizations/categories
export async function getCustomizationCategoriesAction() {
	try {
		const headers = await getHeaders();
		const res = await fetch(`${API_URL}/admin/customizations/categories`, {
			headers,
			cache: 'no-store',
		});
		if (!res.ok) return [];
		return await res.json();
	} catch (error) {
		console.error('Error al obtener categorías de personalización:', error);
		return [];
	}
}

// POST /api/admin/customizations/categories
export async function createCustomizationCategoryAction(data: any) {
	try {
		const headers = await getHeaders();

		const res = await fetch(`${API_URL}/admin/customizations/categories`, {
			method: 'POST',
			headers,
			body: JSON.stringify({
				name: data.name,
				description: data.description || null,
				selectionType: data.selectionType,
				maxSelections: data.maxSelections ?? null, // Enviar tal cual viene
				minSelections: data.minSelections ?? 0,
				isRequired: data.isRequired ?? false,
				sortOrder: data.sortOrder ?? 0,
			}),
		});

		const json = await res.json().catch(() => ({}));

		if (!res.ok) {
			return { success: false, error: json.error || json.message || 'Error al crear categoría' };
		}

		revalidatePath('/admin/opcionespersonalizados');
		return { success: true, message: 'Categoría creada correctamente' };
	} catch (error) {
		console.error(error);
		return { success: false, error: 'Error de conexión con el servidor' };
	}
}

// PUT /api/admin/customizations/categories/:id
export async function updateCustomizationCategoryAction(id: number, data: any) {
	try {
		const headers = await getHeaders();

		const payload = {
			name: data.name,
			description: data.description || null,
			selectionType: data.selectionType,
			maxSelections: data.maxSelections ?? null, // Enviar tal cual viene
			minSelections: data.minSelections ?? 0,
			isRequired: data.isRequired ?? false,
			sortOrder: data.sortOrder ?? 0,
			isActive: data.isActive,
		};


		const res = await fetch(`${API_URL}/admin/customizations/categories/${id}`, {
			method: 'PUT',
			headers,
			body: JSON.stringify(payload),
		});

		const json = await res.json().catch(() => ({}));

		if (!res.ok) {
			// Si hay errores de validación, mostrarlos
			if (json.errors && Array.isArray(json.errors)) {
				console.error('❌ UPDATE - Errores de validación:', json.errors);
			}
			return { success: false, error: json.error || json.message || 'Error al actualizar categoría' };
		}

		revalidatePath('/admin/opcionespersonalizados');
		return { success: true, message: 'Categoría actualizada' };
	} catch (error) {
		console.error('❌ UPDATE - Error de conexión:', error);
		return { success: false, error: 'Error de conexión' };
	}
}

// DELETE /api/admin/customizations/categories/:id
export async function deleteCustomizationCategoryAction(id: number) {
	try {
		const headers = await getHeaders();
		const res = await fetch(`${API_URL}/admin/customizations/categories/${id}`, {
			method: 'DELETE',
			headers,
		});

		const json = await res.json().catch(() => ({}));

		if (!res.ok) {
			return { success: false, error: json.error || json.message || 'No se pudo eliminar' };
		}

		revalidatePath('/admin/opcionespersonalizados');
		return { success: true, message: 'Categoría eliminada' };
	} catch (error) {
		return { success: false, error: 'Error de conexión' };
	}
}

// Toggle (usa el mismo PUT)
export async function toggleCustomizationCategoryStatusAction(id: number, isActive: boolean) {
	try {
		const headers = await getHeaders();
		const res = await fetch(`${API_URL}/admin/customizations/categories/${id}`, {
			method: 'PUT',
			headers,
			body: JSON.stringify({ isActive }),
		});

		if (!res.ok) {
			const json = await res.json().catch(() => ({}));
			return { success: false, error: json.error || 'Error al cambiar estado' };
		}

		revalidatePath('/admin/opcionespersonalizados');
		return { success: true };
	} catch (error) {
		return { success: false, error: 'Error de conexión' };
	}
}