"use client";

import { useMemo, useState } from "react";
import { CustomizationCategory } from "../../types/customization.types";
import { filterCategoriesByName } from "../../utils/customization.utils";

export function useCustomizationFilters(categories: CustomizationCategory[]) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return filterCategoriesByName(categories, search);
  }, [categories, search]);

  return {
    search,
    setSearch,
    filtered,
  };
}
