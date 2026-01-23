import { useMemo } from "react";
import type { CustomizationCategory } from "../../types/customization.types";

export const useCustomizationStats = (categories: CustomizationCategory[]) => {
  return useMemo(() => {
    const totalCategories = categories.length;
    const totalOptions = categories.reduce(
      (sum, cat) => sum + (cat.options?.length || 0),
      0
    );
    const activeOptions = categories.reduce(
      (sum, cat) =>
        sum + (cat.options?.filter((opt) => opt.isActive !== false).length || 0),
      0
    );
    const requiredCategories = categories.filter((cat) => cat.isRequired).length;

    return {
      totalCategories,
      totalOptions,
      activeOptions,
      requiredCategories,
    };
  }, [categories]);
};
