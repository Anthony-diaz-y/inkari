'use client';

import { useCallback, useEffect, useState } from 'react';
import { sileo } from 'sileo';

import {
	getAllSizesAction,
	getAllCustomizationCategoriesAction,
	getProductSizesLinksAction,
	getProductCustomizationsLinksAction,
	saveProductCustomizationSyncAction,
} from '../../actions/product-customization.actions';

import type { SizeLite, CustomizationCategoryLite } from '../../types/product-customization.types';
import { CloudAlert } from 'lucide-react';

interface UseProductCustomizationProps {
	productId?: number | null;
	open: boolean;
}

export const useProductCustomization = ({ productId, open }: UseProductCustomizationProps) => {
	const [loading, setLoading] = useState(false);
	const [saving, setSaving] = useState(false);

	// Data global (todas las opciones disponibles)
	const [allSizes, setAllSizes] = useState<SizeLite[]>([]);
	const [allCategories, setAllCategories] = useState<CustomizationCategoryLite[]>([]);

	// Checks actuales (lo que el usuario va marcando/desmarcando)
	const [selectedSizeIds, setSelectedSizeIds] = useState<Set<number>>(new Set());
	const [selectedCategoryIds, setSelectedCategoryIds] = useState<Set<number>>(new Set());

	// Cargar data cuando se abre el modal
	const loadData = useCallback(async () => {
		try {
			setLoading(true);

			// Traer todas las opciones disponibles (sizes + categorías)
			const [sizes, categories] = await Promise.all([getAllSizesAction(), getAllCustomizationCategoriesAction()]);

			setAllSizes(Array.isArray(sizes) ? sizes.filter((s: any) => s.isActive !== false) : []);
			setAllCategories(Array.isArray(categories) ? categories.filter((c: any) => c.isActive !== false) : []);

			// Si estamos editando un producto, cargar sus asignaciones actuales
			if (productId) {
				const [productSizes, productCustomizations] = await Promise.all([
					getProductSizesLinksAction(productId),
					getProductCustomizationsLinksAction(productId),
				]);

				const sizeIds = new Set<number>(
					(Array.isArray(productSizes) ? productSizes : [])
						.map((ps: any) => Number(ps.sizeId ?? ps.size?.id))
						.filter((x: any) => Number.isFinite(x)),
				);

				const categoryIds = new Set<number>(
					(Array.isArray(productCustomizations) ? productCustomizations : [])
						.map((pc: any) => Number(pc.customizationCategoryId ?? pc.customizationCategory?.id))
						.filter((x: any) => Number.isFinite(x)),
				);

				setSelectedSizeIds(sizeIds);
				setSelectedCategoryIds(categoryIds);
			} else {
				// Modo "crear": limpiar checks
				setSelectedSizeIds(new Set());
				setSelectedCategoryIds(new Set());
			}
		} catch (e) {
			console.error(e);
			sileo.error({
				title: 'Error al cargar datos',
				description: 'No se pudieron cargar las opciones de personalización. Intenta nuevamente.',
				icon: <CloudAlert />,
			});
		} finally {
			setLoading(false);
		}
	}, [productId]);

	useEffect(() => {
		if (open) loadData();
	}, [open, loadData]);

	// Toggle checks
	const toggleSize = useCallback((sizeId: number) => {
		setSelectedSizeIds((prev) => {
			const next = new Set(prev);
			if (next.has(sizeId)) next.delete(sizeId);
			else next.add(sizeId);
			return next;
		});
	}, []);

	const toggleCategory = useCallback((categoryId: number) => {
		setSelectedCategoryIds((prev) => {
			const next = new Set(prev);
			if (next.has(categoryId)) next.delete(categoryId);
			else next.add(categoryId);
			return next;
		});
	}, []);

	// Guardar (sync: agregar + quitar)
	const save = useCallback(
		async (selectedProductId: number) => {
			try {
				setSaving(true);

				const result = await saveProductCustomizationSyncAction({
					productId: selectedProductId,
					sizeIds: Array.from(selectedSizeIds),
					customizationCategoryIds: Array.from(selectedCategoryIds),
				});

				if (result.success) {
					sileo.success({
						title: 'Personalización guardada',
						description: 'Las opciones de personalización se han guardado exitosamente.',
					});
					return true;
				} else {
					sileo.error({
						title: 'Error al guardar',
						description: result.error || 'Hubo un problema al guardar las opciones de personalización. Intenta nuevamente.',
						icon: <CloudAlert />,
					});
					return false;
				}
			} catch (e) {
				console.error(e);
				sileo.error({
					title: 'Error al guardar',
					description: 'Hubo un problema al guardar las opciones de personalización. Intenta nuevamente.',
					icon: <CloudAlert />,
				});
				return false;
			} finally {
				setSaving(false);
			}
		},
		[selectedSizeIds, selectedCategoryIds],
	);

	return {
		loading,
		saving,
		allSizes,
		allCategories,
		selectedSizeIds,
		selectedCategoryIds,
		toggleSize,
		toggleCategory,
		save,
	};
};
