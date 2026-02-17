import { useState, useEffect, useCallback } from 'react';
import { sileo } from 'sileo';
import { Category } from '../../types/category.types';
//  Importamos el tipo del Schema de Zod
import { CategorySchemaType } from '../../schemas/category.schema';

import {
	getCategoriesAction,
	createCategoryAction,
	updateCategoryAction,
	deleteCategoryAction,
	toggleCategoryStatusAction,
} from '../../actions/category.actions';
import { CloudAlert } from 'lucide-react';

export const useCategories = () => {
	const [categories, setCategories] = useState<Category[]>([]);
	const [loading, setLoading] = useState(true);

	// Recargar datos
	const refreshCategories = useCallback(async () => {
		try {
			const data = await getCategoriesAction();
			// Aseguramos a TS que lo que viene es un array de categorías
			setCategories(data as Category[]);
		} catch (error) {
			sileo.error({
				title: 'Error al cargar categorías',
				description: 'No se pudieron cargar las categorías. Intenta nuevamente.',
				icon: <CloudAlert />,
			});
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		refreshCategories();
	}, [refreshCategories]);

	// --- CREAR ---
	// 👇 CAMBIO: Usamos CategorySchemaType para coincidir con la Server Action
	const addCategory = useCallback(
		async (data: CategorySchemaType) => {
			const result = await createCategoryAction(data);
			if (result.success) {
				sileo.success({ title: 'Categoría creada', description: 'La categoría se ha creado exitosamente.' });
				refreshCategories();
				return true;
			} else {
				sileo.error({
					title: 'Error al crear categoría',
					description: result.error || 'Hubo un problema al crear la categoría.',
					icon: <CloudAlert />,
				});
				return false;
			}
		},
		[refreshCategories],
	);

	// --- ACTUALIZAR ---
	// 👇 CAMBIO: Aquí también, usamos CategorySchemaType
	const updateCategory = useCallback(
		async (id: number, data: CategorySchemaType) => {
			const result = await updateCategoryAction(id, data);
			if (result.success) {
				sileo.success({ title: 'Categoría actualizada', description: 'La categoría se ha actualizado exitosamente.' });
				refreshCategories();
				return true;
			} else {
				sileo.error({
					title: 'Error al actualizar categoría',
					description: result.error || 'Hubo un problema al actualizar la categoría.',
					icon: <CloudAlert />,
				});
				return false;
			}
		},
		[refreshCategories],
	);

	// --- ELIMINAR ---
	const deleteCategory = useCallback(
		async (id: number) => {
			const result = await deleteCategoryAction(id);
			if (result.success) {
				sileo.success({ title: 'Categoría eliminada', description: 'La categoría se ha eliminado exitosamente.' });
				refreshCategories();
				return true;
			} else {
				sileo.error({
					title: 'Error al eliminar categoría',
					description: result.error || 'Hubo un problema al eliminar la categoría.',
					icon: <CloudAlert />,
				});
				return false;
			}
		},
		[refreshCategories],
	);

	// --- TOGGLE ---
	const toggleCategoryActive = useCallback(async (id: number, currentStatus: boolean) => {
		// Optimistic Update
		setCategories((prev) => prev.map((cat) => (cat.id === id ? { ...cat, isActive: !currentStatus } : cat)));

		const result = await toggleCategoryStatusAction(id, !currentStatus);

		if (result.success) {
			sileo.success({ title: 'Estado actualizado', description: 'El estado de la categoría se ha actualizado exitosamente.' });
		} else {
			// Rollback si falla
			setCategories((prev) => prev.map((cat) => (cat.id === id ? { ...cat, isActive: currentStatus } : cat)));
			sileo.error({
				title: 'Error al actualizar estado',
				description: result.error || 'Hubo un problema al actualizar el estado de la categoría.',
				icon: <CloudAlert />,
			});
		}
	}, []);

	return {
		categories,
		loading,
		addCategory,
		updateCategory,
		deleteCategory,
		toggleCategoryActive,
		refreshCategories,
	};
};
