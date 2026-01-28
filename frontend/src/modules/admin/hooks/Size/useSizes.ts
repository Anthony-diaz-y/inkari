import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Size, SizeFormValues } from '../../types/size.types';
import {
  getSizesAction,
  createSizeAction,
  updateSizeAction,
  deleteSizeAction,
} from '../../actions/size.actions';

export const useSizes = () => {
  const [sizes, setSizes] = useState<Size[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshSizes = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getSizesAction();
      setSizes(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Error al cargar tamaños');
      setSizes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSizes();
  }, [refreshSizes]);

  const saveSize = useCallback(async (data: SizeFormValues & { id?: number }) => {
    try {
      const result = data.id
        ? await updateSizeAction(data.id, data)
        : await createSizeAction(data);

      if (result.success) {
        toast.success(result.message);
        refreshSizes();
        return true;
      }

      toast.error(result.error || 'Error al guardar');
      return false;
    } catch {
      toast.error('Error inesperado');
      return false;
    }
  }, [refreshSizes]);

  const deleteSize = useCallback(async (id: number) => {
    const result = await deleteSizeAction(id);
    if (result.success) {
      toast.success(result.message);
      refreshSizes();
      return true;
    }
    toast.error(result.error || 'No se pudo eliminar');
    return false;
  }, [refreshSizes]);

  const toggleSizeActive = useCallback(async (id: number, current: boolean) => {
    setSizes((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: !current } : s)));

    const result = await updateSizeAction(id, { isActive: !current });
    if (result.success) {
      toast.success(result.message);
      return true;
    }

    setSizes((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: current } : s)));
    toast.error(result.error || 'Error al cambiar estado');
    return false;
  }, []);

  return { sizes, loading, refreshSizes, saveSize, deleteSize, toggleSizeActive };
};
