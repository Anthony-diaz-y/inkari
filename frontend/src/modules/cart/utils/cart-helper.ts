export const generateCartItemId = (productId: number, sizeId: number, customizations: any[]) => {
	const custIds = customizations
		.map((c) => c.id)
		.sort((a, b) => a - b)
		.join('-');
	return `${productId}-${sizeId}-${custIds}`;
};
