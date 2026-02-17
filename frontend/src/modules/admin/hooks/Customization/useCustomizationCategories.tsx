'use client';

import { useState, useEffect, useCallback } from 'react';
import { sileo } from 'sileo';

import { CustomizationCategory } from '../../types/customization.types';
import { CustomizationCategorySchemaType } from '../../schemas/customization-category.schema';

import {
	getCustomizationCategoriesAction,
	createCustomizationCategoryAction,
	updateCustomizationCategoryAction,
	deleteCustomizationCategoryAction,
	toggleCustomizationCategoryStatusAction,
} from '../../actions/customization-category.actions';
import { CloudAlert } from 'lucide-react';

export const useCustomizationCategories = () => {
	const [categories, setCategories] = useState<CustomizationCategory[]>([]);
	const [loading, setLoading] = useState(true);

	const refreshCategories = useCallback(async () => {
		try {
			const data = await getCustomizationCategoriesAction();
			setCategories(data as CustomizationCategory[]);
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

	const addCategory = useCallback(
		async (data: CustomizationCategorySchemaType) => {
			const result = await createCustomizationCategoryAction(data);
			if (result.success) {
				sileo.success({ title: 'Categoría creada', description: 'La categoría se ha creado exitosamente.' });
				refreshCategories();
				return true;
			}
			sileo.error({
				title: 'Error al crear categoría',
				description: result.error || 'Hubo un problema al crear la categoría.',
				icon: <CloudAlert />,
			});
			return false;
		},
		[refreshCategories],
	);

	const updateCategory = useCallback(
		async (id: number, data: CustomizationCategorySchemaType) => {
			const result = await updateCustomizationCategoryAction(id, data);
			if (result.success) {
				sileo.success({ title: 'Categoría actualizada', description: 'La categoría se ha actualizado exitosamente.' });
				refreshCategories();
				return true;
			}
			sileo.error({
				title: 'Error al actualizar categoría',
				description: result.error || 'Hubo un problema al actualizar la categoría.',
				icon: <CloudAlert />,
			});
			return false;
		},
		[refreshCategories],
	);

	const deleteCategory = useCallback(
		async (id: number) => {
			const result = await deleteCustomizationCategoryAction(id);
			if (result.success) {
				sileo.success({ title: 'Categoría eliminada', description: 'La categoría se ha eliminado exitosamente.' });
				refreshCategories();
				return true;
			}
			sileo.error({
				title: 'Error al eliminar categoría',
				description: result.error || 'Hubo un problema al eliminar la categoría.',
				icon: <CloudAlert />,
			});
			return false;
		},
		[refreshCategories],
	);

	const toggleCategoryActive = useCallback(async (id: number, currentStatus: boolean) => {
		// optimistic
		setCategories((prev) => prev.map((cat) => (cat.id === id ? { ...cat, isActive: !currentStatus } : cat)));

		const result = await toggleCustomizationCategoryStatusAction(id, !currentStatus);

		if (result.success) {
			sileo.success({ title: 'Estado actualizado', description: 'El estado de la categoría se ha actualizado exitosamente.' });
		} else {
			// rollback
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
