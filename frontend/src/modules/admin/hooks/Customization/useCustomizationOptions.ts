"use client";

import { useCallback } from "react";
import { toast } from "sonner";

import { CustomizationOptionSchemaType } from "../../schemas/customization-option.schema";

import {
  createCustomizationOptionAction,
  updateCustomizationOptionAction,
  deleteCustomizationOptionAction,
  toggleCustomizationOptionStatusAction,
} from "../../actions/customization-option.actions";

export const useCustomizationOptions = (refreshCategories: () => Promise<void> | void) => {
  const addOption = useCallback(
    async (categoryId: number, data: CustomizationOptionSchemaType) => {
      const result = await createCustomizationOptionAction(categoryId, data);
      if (result.success) {
        toast.success("Opción creada exitosamente");
        await refreshCategories();
        return true;
      }
      toast.error(result.error || "Error al crear opción");
      return false;
    },
    [refreshCategories]
  );

  const updateOption = useCallback(
    async (optionId: number, data: CustomizationOptionSchemaType) => {
      const result = await updateCustomizationOptionAction(optionId, data);
      if (result.success) {
        toast.success("Opción actualizada exitosamente");
        await refreshCategories();
        return true;
      }
      toast.error(result.error || "Error al actualizar opción");
      return false;
    },
    [refreshCategories]
  );

  const deleteOption = useCallback(
    async (optionId: number) => {
      const result = await deleteCustomizationOptionAction(optionId);
      if (result.success) {
        toast.success("Opción eliminada exitosamente");
        await refreshCategories();
        return true;
      }
      toast.error(result.error || "Error al eliminar opción");
      return false;
    },
    [refreshCategories]
  );

  const toggleOptionActive = useCallback(
    async (optionId: number, currentStatus: boolean) => {
      const result = await toggleCustomizationOptionStatusAction(optionId, !currentStatus);
      if (result.success) {
        toast.success(`Opción ${!currentStatus ? "activada" : "desactivada"}`);
        await refreshCategories();
      } else {
        toast.error(result.error || "Error al actualizar estado");
      }
    },
    [refreshCategories]
  );

  return { addOption, updateOption, deleteOption, toggleOptionActive };
};
