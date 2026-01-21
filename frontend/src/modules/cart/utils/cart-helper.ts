export const generateCartItemId = (productId: number, sizeId: number, customizations: any[]) => {
	const custIds = customizations
		.map((c) => c.id)
		.sort()
		.join('-');
	return `${productId}-${sizeId}-${custIds}`;
};
