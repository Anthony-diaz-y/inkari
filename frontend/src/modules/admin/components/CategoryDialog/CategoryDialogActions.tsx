"use client";

import { Button } from "@/components/ui/button";

interface CategoryDialogActionsProps {
  isEditing: boolean;
  onCancel: () => void;
}

export const CategoryDialogActions = ({
  isEditing,
  onCancel,
}: CategoryDialogActionsProps) => {
  return (
    <div className="flex justify-end gap-3 pt-4">
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        className="cursor-pointer"
      >
        Cancelar
      </Button>
      <Button
        type="submit"
        className="bg-[#5D4032] hover:bg-[#5D4032]/90 cursor-pointer"
      >
        {isEditing ? "Guardar Cambios" : "Crear Categoría"}
      </Button>
    </div>
  );
};

