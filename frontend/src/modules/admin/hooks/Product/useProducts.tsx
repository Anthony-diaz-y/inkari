import { useState, useEffect, useCallback } from 'react';
import { sileo } from 'sileo';
import { Product } from '../../types/product.types';
import { ProductSchemaType } from '../../schemas/product.schema';

import {
	getProductsAction,
	createProductAction,
	updateProductAction,
	deleteProductAction,
	toggleProductStatusAction,
} from '../../actions/product.actions';
import { CloudAlert } from 'lucide-react';

export const useProducts = () => {
	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);

	const refreshProducts = useCallback(async () => {
		try {
			setLoading(true);
			const data = await getProductsAction();
			if (Array.isArray(data)) {
				setProducts(data as Product[]);
			} else {
				setProducts([]);
			}
		} catch (error) {
			console.error(error);
			sileo.error({ title: 'Error', description: 'No se pudieron cargar los productos', icon: <CloudAlert /> });
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		refreshProducts();
	}, [refreshProducts]);

	// USAMOS ProductSchemaType
	// Aceptamos el esquema del formulario + el ID opcional para edición
	const saveProduct = useCallback(
		async (data: ProductSchemaType & { id?: number }) => {
			try {
				let result;
				if (data.id) {
					result = await updateProductAction(data.id, data);
				} else {
					result = await createProductAction(data);
				}

				if (result.success) {
					sileo.success({ title: 'Éxito', description: result.message });
					refreshProducts();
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
		[refreshProducts],
	);

	const deleteProduct = useCallback(
		async (id: number) => {
			try {
				const result = await deleteProductAction(id);
				if (result.success) {
					sileo.success({ title: 'Producto eliminado', description: result.message });
					refreshProducts();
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
		[refreshProducts],
	);

	const toggleProductActive = useCallback(async (id: number, currentStatus: boolean) => {
		// Optimistic UI
		setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, isActive: !currentStatus } : p)));

		try {
			const result = await toggleProductStatusAction(id, !currentStatus);
			if (result.success) {
				sileo.success({ title: 'Estado actualizado', description: 'Estado del producto actualizado.' });
			} else {
				// Rollback
				setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, isActive: currentStatus } : p)));
				sileo.error({ title: 'Error', description: result.error, icon: <CloudAlert /> });
			}
		} catch (error) {
			// Rollback
			setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, isActive: currentStatus } : p)));
			sileo.error({ title: 'Error', description: 'Error de conexión', icon: <CloudAlert /> });
		}
	}, []);

	return {
		products,
		loading,
		refreshProducts,
		saveProduct,
		deleteProduct,
		toggleProductActive,
	};
};
