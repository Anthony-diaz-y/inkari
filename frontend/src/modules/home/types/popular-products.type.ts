export interface CustomizationOption {
	id: number;
	name: string;
	priceModifier: string;
	isDefault: boolean;
}

export interface CustomizationCategory {
	id: number;
	name: string;
	allowMultiple: boolean;
	maxSelections: number;
	options: CustomizationOption[];
}

export interface ProductCustomization {
	isRequired: boolean;
	customizationCategory: CustomizationCategory;
}

export interface ProductSize {
	id: number;
	name: string;
	priceModifier: string;
}

export interface PopularProduct {
	id: number;
	name: string;
	description: string;
	basePrice: string;
	image: string;
	category: { name: string };
	sizes: ProductSize[];
	customizations: ProductCustomization[];
}
