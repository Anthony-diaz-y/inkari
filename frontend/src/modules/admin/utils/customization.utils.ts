import { CustomizationCategory } from "../types/customization.types";

export function filterCategoriesByName(
  categories: CustomizationCategory[],
  q: string
) {
  const query = q.trim().toLowerCase();
  if (!query) return categories;
  return categories.filter((c) => c.name.toLowerCase().includes(query));
}

export function getCustomizationStats(categories: CustomizationCategory[]) {
  const totalCategories = categories.length;

  // Usa optionsCount si viene; si no, cae a options.length
  const totalOptions = categories.reduce((sum, c) => {
    const count =
      typeof (c as any).optionsCount === "number"
        ? (c as any).optionsCount
        : c.options?.length ?? 0;
    return sum + count;
  }, 0);

  const activeOptions = categories.reduce((sum, c) => {
    const count =
      typeof (c as any).activeOptionsCount === "number"
        ? (c as any).activeOptionsCount
        : (c.options ?? []).filter((o) => o.isActive).length;
    return sum + count;
  }, 0);

  const multiSelect = categories.filter((c) => c.selectionType === "multiple").length;
  const singleSelect = totalCategories - multiSelect;

  const activeCategories = categories.filter((c) => c.isActive).length;

  return { totalCategories, activeCategories, totalOptions, activeOptions, multiSelect, singleSelect };
}
