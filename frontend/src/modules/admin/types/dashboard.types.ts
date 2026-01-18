export interface KpiStatus {
	value: number;
	growth: number;
}

export interface GeneralStatus {
	sales: KpiStatus;
	netRevenue: { value: number };
	discounts: { value: number };
	orders: KpiStatus;
	customers: KpiStatus;
	avgTicket: {
		value: number;
	};
}

export interface CategoryAnalysis {
	name: string;
	revenue: number;
	itemsSold: number;
}

export interface TopProduct {
	productName: string;
	totalSold: string | number;
	totalRevenue: string | number;
}

export interface SalesHistory {
	month: string;
	sales: string | number;
}

export interface DashboardResponse {
	filterInfo: {
		periodSelected: string;
		range: {
			start: string;
			end: string;
		};
	};
	generalStatus: GeneralStatus;
	categoryAnalysis: CategoryAnalysis[];
	topCustomizations: any[]; // Hasta que se defina el tipo correcto
	topProducts: TopProduct[];
	salesHistory: SalesHistory[];
}
