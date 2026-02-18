import { useState, useEffect, useCallback } from 'react';
import { sileo } from 'sileo';
import { ProductSize, ProductSizeFormValues } from '../../types/product-size.types';
import {
	getProductSizesAction,
	createProductSizeAction,
	updateProductSizeAction,
	deleteProductSizeAction,
} from '../../actions/product-size.actions';
import { CloudAlert } from 'lucide-react';

export const useProductSizes = (productId: number) => {
	const [sizes, setSizes] = useState<ProductSize[]>([]);
	const [loading, setLoading] = useState(true);

	// Cargar tamaños
	const refreshSizes = useCallback(async () => {
		if (!productId) return;
		try {
			setLoading(true);
			const data = await getProductSizesAction(productId);
			if (Array.isArray(data)) {
				setSizes(data);
			} else {
				setSizes([]);
			}
		} catch (error) {
			console.error(error);
			sileo.error({ title: 'Error', description: 'No se pudieron cargar los tamaños', icon: <CloudAlert /> });
		} finally {
			setLoading(false);
		}
	}, [productId]);

	useEffect(() => {
		refreshSizes();
	}, [refreshSizes]);

	// Guardar (Crear/Editar)
	const saveSize = useCallback(
		async (data: ProductSizeFormValues & { id?: number }) => {
			try {
				let result;
				if (data.id) {
					result = await updateProductSizeAction(data.id, data);
				} else {
					result = await createProductSizeAction(productId, data);
				}

				if (result.success) {
					sileo.success({ title: 'Éxito', description: result.message });
					refreshSizes();
					return true;
				} else {
					sileo.error({ title: 'Error', description: result.error, icon: <CloudAlert /> });
					return false;
				}
			} catch (error) {
				sileo.error({ title: 'Error', description: 'Error de conexión', icon: <CloudAlert /> });
				return false;
			}
		},
		[productId, refreshSizes],
	);

	// Eliminar
	const deleteSize = useCallback(
		async (id: number) => {
			try {
				const result = await deleteProductSizeAction(id);
				if (result.success) {
					sileo.success({ title: 'Éxito', description: result.message });
					refreshSizes();
					return true;
				} else {
					sileo.error({ title: 'Error', description: result.error, icon: <CloudAlert /> });
					return false;
				}
			} catch (error) {
				sileo.error({ title: 'Error', description: 'Error de conexión', icon: <CloudAlert /> });
				return false;
			}
		},
		[refreshSizes],
	);

	// Toggle Estado (Optimista)
	const toggleSizeActive = useCallback(async (id: number, currentStatus: boolean) => {
		// 1. Optimistic Update
		setSizes((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: !currentStatus } : s)));

		try {
			const { toggleProductSizeStatusAction } = await import('../../actions/product-size.actions');
			const result = await toggleProductSizeStatusAction(id, !currentStatus);

			if (result.success) {
				sileo.success({ title: 'Estado actualizado', description: 'Estado del tamaño actualizado.' });
			} else {
				// Rollback
				setSizes((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: currentStatus } : s)));
				sileo.error({ title: 'Error', description: result.error, icon: <CloudAlert /> });
			}
		} catch (error) {
			// Rollback
			setSizes((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: currentStatus } : s)));
			sileo.error({ title: 'Error', description: 'Error de conexión', icon: <CloudAlert /> });
		}
	}, []);

	return {
		sizes,
		loading,
		refreshSizes,
		saveSize,
		deleteSize,
		toggleSizeActive,
	};
};
