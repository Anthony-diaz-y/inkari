export interface OrderUser {
	name: string;
	email: string;
	phone: string;
}

export interface OrderItemCustomization {
	id: number;
	optionName: string;
	price: string;
}

export interface ClientOrderItem {
	id: number;
	orderId: number;
	productId: number;
	sizeId: number | null;
	unitPrice: string;
	subtotal: string;
	productName: string;
	sizeName: string;
	quantity: number;
	createdAt: string;
	updatedAt: string;
	product: {
		name: string;
		image: string;
	};
	customizations: OrderItemCustomization[];
}

export interface ClientOrder {
	id: number;
	userId: number;
	orderNumber: string;
	status: 'pagado' | 'reembolsado' | 'error_stock' | 'pendiente';
	subtotal: string;
	couponCode: string | null;
	discountAmount: string;
	total: string;
	deliveryAddress: string;
	contactPhone: string;
	notes: string | null;
	paymentIntentId: string;
	isPaid: boolean;
	createdAt: string;
	updatedAt: string;
	user?: OrderUser;
	items: ClientOrderItem[];
	itemsCount: number;
}
