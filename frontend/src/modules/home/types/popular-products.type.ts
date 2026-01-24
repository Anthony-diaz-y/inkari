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
	id?: number;
	name?: string;
	priceModifier?: string;
}

// Nueva interfaz para la categoría completa según tu JSON
export interface Category {
	id: number;
	name: string;
	description?: string;
	image?: string;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface PopularProduct {
	id: number;
	name: string;
	description: string;
	basePrice: string;
	stock: number;
	image: string;
	isActive: boolean;
	categoryId: number;
	category: Category;
	createdAt: string;
	updatedAt: string;

	sizes: ProductSize[];
	customizations: ProductCustomization[];
}
