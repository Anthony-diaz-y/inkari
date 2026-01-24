export type SelectionType = "single" | "multiple";

export type CustomizationOption = {
  id: number;
  categoryId: number;
  name: string;
  description: string | null;
  priceModifier: string; // viene como string "0.00" en tu API
  isDefault: boolean;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CustomizationCategory = {
  id: number;
  name: string;
  description: string | null;
  selectionType: SelectionType;
  maxSelections: number | null;
  minSelections: number;
  isRequired: boolean;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  options: CustomizationOption[];
  optionsCount: number;
  activeOptionsCount: number;
};
