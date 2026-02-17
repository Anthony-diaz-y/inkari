import { useCallback, useEffect, useState } from 'react';
import { sileo } from 'sileo';
import { Size, SizeFormValues } from '../../types/size.types';
import { getSizesAction, createSizeAction, updateSizeAction, deleteSizeAction } from '../../actions/size.actions';
import { CloudAlert } from 'lucide-react';

export const useSizes = () => {
	const [sizes, setSizes] = useState<Size[]>([]);
	const [loading, setLoading] = useState(true);

	const refreshSizes = useCallback(async () => {
		try {
			setLoading(true);
			const data = await getSizesAction();
			setSizes(Array.isArray(data) ? data : []);
		} catch {
			sileo.error({ title: 'Error', description: 'No se pudieron cargar los tamaños', icon: <CloudAlert /> });
			setSizes([]);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		refreshSizes();
	}, [refreshSizes]);

	const saveSize = useCallback(
		async (data: SizeFormValues & { id?: number }) => {
			try {
				const result = data.id ? await updateSizeAction(data.id, data) : await createSizeAction(data);

				if (result.success) {
					sileo.success({ title: 'Éxito', description: result.message });
					refreshSizes();
					return true;
				}

				sileo.error({ title: 'Error', description: result.error || 'No se pudo guardar el tamaño', icon: <CloudAlert /> });
				return false;
			} catch {
				sileo.error({ title: 'Error', description: 'Error de conexión', icon: <CloudAlert /> });
				return false;
			}
		},
		[refreshSizes],
	);

	const deleteSize = useCallback(
		async (id: number) => {
			const result = await deleteSizeAction(id);
			if (result.success) {
				sileo.success({ title: 'Éxito', description: result.message });
				refreshSizes();
				return true;
			}
			sileo.error({ title: 'Error', description: result.error || 'No se pudo eliminar el tamaño', icon: <CloudAlert /> });
			return false;
		},
		[refreshSizes],
	);

	const toggleSizeActive = useCallback(async (id: number, current: boolean) => {
		setSizes((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: !current } : s)));

		const result = await updateSizeAction(id, { isActive: !current });
		if (result.success) {
			sileo.success({ title: 'Éxito', description: result.message });
			return true;
		}

		setSizes((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: current } : s)));
		sileo.error({
			title: 'Error',
			description: result.error || 'No se pudo actualizar el estado del tamaño',
			icon: <CloudAlert />,
		});
		return false;
	}, []);

	return { sizes, loading, refreshSizes, saveSize, deleteSize, toggleSizeActive };
};
