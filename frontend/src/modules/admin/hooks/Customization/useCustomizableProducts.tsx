'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { sileo } from 'sileo';
import { getCustomizableProductsAction } from '../../actions/product-customization.actions';
import type { CustomizableProduct } from '../../types/product-customization.types';
import { CloudAlert } from 'lucide-react';

function useDebouncedValue<T>(value: T, delay = 400) {
	const [debounced, setDebounced] = useState(value);

	useEffect(() => {
		const t = setTimeout(() => setDebounced(value), delay);
		return () => clearTimeout(t);
	}, [value, delay]);

	return debounced;
}

export const useCustomizableProducts = () => {
	const [products, setProducts] = useState<CustomizableProduct[]>([]);
	const [loading, setLoading] = useState(true);

	const [search, setSearch] = useState('');
	const debouncedSearch = useDebouncedValue(search.trim(), 350);

	const refresh = useCallback(async () => {
		try {
			setLoading(true);
			const data = await getCustomizableProductsAction(debouncedSearch);
			setProducts(Array.isArray(data) ? data : []);
		} catch (e) {
			console.error(e);
			sileo.error({
				title: 'Error al cargar productos',
				description: 'No se pudieron cargar los productos personalizables. Intenta nuevamente.',
				icon: <CloudAlert />,
			});
			setProducts([]);
		} finally {
			setLoading(false);
		}
	}, [debouncedSearch]);

	useEffect(() => {
		refresh();
	}, [refresh]);

	const stats = useMemo(() => {
		const total = products.length;
		const activos = products.filter((p) => p.isActive !== false).length; // si no tienes isActive en response, esto queda como total
		const totalSizes = products.reduce((acc, p) => acc + (p.sizesCount ?? p.sizes?.length ?? 0), 0);
		return { total, activos, totalSizes };
	}, [products]);

	return {
		products,
		loading,
		search,
		setSearch,
		refresh,
		stats,
	};
};
