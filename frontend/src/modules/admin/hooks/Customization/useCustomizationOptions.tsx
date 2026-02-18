'use client';

import { useCallback } from 'react';
import { sileo } from 'sileo';

import { CustomizationOptionSchemaType } from '../../schemas/customization-option.schema';

import {
	createCustomizationOptionAction,
	updateCustomizationOptionAction,
	deleteCustomizationOptionAction,
	toggleCustomizationOptionStatusAction,
} from '../../actions/customization-option.actions';
import { CloudAlert } from 'lucide-react';

export const useCustomizationOptions = (refreshCategories: () => Promise<void> | void) => {
	const addOption = useCallback(
		async (categoryId: number, data: CustomizationOptionSchemaType) => {
			const result = await createCustomizationOptionAction(categoryId, data);
			if (result.success) {
				sileo.success({ title: 'Opción creada', description: 'La opción se ha creado exitosamente.' });
				await refreshCategories();
				return true;
			}
			sileo.error({
				title: 'Error al crear opción',
				description: result.error || 'Hubo un problema al crear la opción.',
				icon: <CloudAlert />,
			});
			return false;
		},
		[refreshCategories],
	);

	const updateOption = useCallback(
		async (optionId: number, data: CustomizationOptionSchemaType) => {
			const result = await updateCustomizationOptionAction(optionId, data);
			if (result.success) {
				sileo.success({ title: 'Opción actualizada', description: 'La opción se ha actualizado exitosamente.' });
				await refreshCategories();
				return true;
			}
			sileo.error({
				title: 'Error al actualizar opción',
				description: result.error || 'Hubo un problema al actualizar la opción.',
				icon: <CloudAlert />,
			});
			return false;
		},
		[refreshCategories],
	);

	const deleteOption = useCallback(
		async (optionId: number) => {
			const result = await deleteCustomizationOptionAction(optionId);
			if (result.success) {
				sileo.success({ title: 'Opción eliminada', description: 'La opción se ha eliminado exitosamente.' });
				await refreshCategories();
				return true;
			}
			sileo.error({
				title: 'Error al eliminar opción',
				description: result.error || 'Hubo un problema al eliminar la opción.',
				icon: <CloudAlert />,
			});
			return false;
		},
		[refreshCategories],
	);

	const toggleOptionActive = useCallback(
		async (optionId: number, currentStatus: boolean) => {
			const result = await toggleCustomizationOptionStatusAction(optionId, !currentStatus);
			if (result.success) {
				sileo.success({ title: 'Estado actualizado', description: 'El estado de la opción se ha actualizado exitosamente.' });
				await refreshCategories();
			} else {
				sileo.error({
					title: 'Error al actualizar estado',
					description: result.error || 'Hubo un problema al actualizar el estado de la opción.',
					icon: <CloudAlert />,
				});
				return false;
			}
		},
		[refreshCategories],
	);

	return { addOption, updateOption, deleteOption, toggleOptionActive };
};
