export type CouponType = 'percentage' | 'fixed';
export type CouponStatus = 'ACTIVO' | 'EXPIRADO' | 'AGOTADO' | 'INACTIVO';

export interface Coupon {
	id: number;
	code: string;
	type: CouponType;
	value: number;
	minPurchaseAmount: string | number;
	maxDiscountAmount: string | number;
	usageLimit: number;
	usedCount: number;
	expirationDate: string;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
	calculatedStatus?: CouponStatus;
}

export interface CreateCouponDTO {
	code: string;
	type: CouponType;
	value: number;
	expirationDate: string;
	usageLimit: number;
	minPurchaseAmount: number;
	maxDiscountAmount: number;
}
