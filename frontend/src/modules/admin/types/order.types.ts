export type OrderStatus = 'pendiente' | 'pagado' | 'reembolsado' | 'error_stock' | 'cancelado';

export interface OrderUser {
	name: string;
	email: string;
	phone: string | null;
}

export interface OrderProduct {
	name: string;
	image: string;
}

export interface OrderItemCustomization {
	optionName: string;
	price: string | number;
}

export interface OrderItem {
	id: number;
	orderId: number;
	productId: number;
	sizeId: number | null;
	unitPrice: string | number;
	subtotal: string | number;
	productName: string;
	sizeName: string;
	quantity: number;
	createdAt: string;
	updatedAt: string;
	product: OrderProduct;
	customizations: OrderItemCustomization[];
}

export interface Order {
	id: number;
	userId: number;
	orderNumber: string;
	status: OrderStatus;
	subtotal: string | number;
	couponCode: string | null;
	discountAmount: string | number;
	total: string | number;
	deliveryAddress: string;
	contactPhone: string;
	notes: string | null;
	paymentIntentId: string;
	isPaid: boolean;
	createdAt: string;
	updatedAt: string;
	user: OrderUser;
	items: OrderItem[];
}

export interface OrderResponse {
	orders: Order[];
	pagination: {
		totalItems: number;
		totalPages: number;
		currentPage: number;
	};
	stats: Stats;
}

export interface Stats {
	totalOrders: number;
	globalTotal: number;
	totalPaid: number;
	totalRefunds: number;
	netSales: number;
}
