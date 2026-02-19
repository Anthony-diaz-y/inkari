export interface Category {
	id: number;
	name: string;
	description?: string;
	image?: string;
	isActive: boolean;
}

export interface SizeDetail {
	id: number;
	name: string;
	description: string;
	volume: string;
}

export interface ProductSize {
	id: number;
	sizeId: number;
	priceModifier: string | number;
	isActive: boolean;
	displayPrice: string;
	size: SizeDetail;
}

export interface CustomizationOption {
	id: number;
	name: string;
	description: string | null;
	priceModifier: string | number;
	displayPrice: string;
	isIncluded: boolean;
}

export interface CustomizationCategory {
	id: number;
	name: string;
	description: string | null;
	selectionType: 'single' | 'multiple';
	maxSelections: number | null;
	minSelections: number;
	isRequired: boolean;
	options: CustomizationOption[];
}

export interface ProductCustomization {
	id: number;
	customizationCategory: CustomizationCategory;
}

export interface ProductDetail {
	id: number;
	name: string;
	description: string;
	basePrice: string | number;
	stock: number;
	image: string;
	isActive: boolean;
	categoryId: number;
	category: Category;
	sizes: ProductSize[];
	customizations: ProductCustomization[];
	slug: string;
}
