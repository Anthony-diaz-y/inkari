"use client";

import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface CategoryDialogActionsProps {
  isEditing: boolean;
  onCancel: () => void;
  isLoading?: boolean; // Nuevo prop
}

export const CategoryDialogActions = ({
  isEditing,
  onCancel,
  isLoading = false,
}: CategoryDialogActionsProps) => {
  return (
    <div className="flex justify-end gap-3 pt-4">
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        disabled={isLoading}
        className="cursor-pointer"
      >
        Cancelar
      </Button>
      <Button
        type="submit"
        disabled={isLoading}
        className="bg-[#5D4032] hover:bg-[#5D4032]/90 cursor-pointer min-w-[140px]"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Guardando...
          </>
        ) : (
          isEditing ? "Guardar Cambios" : "Crear Categoría"
        )}
      </Button>
    </div>
  );
};