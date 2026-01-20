import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CheckoutFormData {
	email: string;
	phone: string;
	name: string;
	storeId: number | null;
	pickupStoreName: string;
	pickupAddress: string;
	couponCode: string | null;
	notes: string;
	couponDiscount: number;
}

interface CheckoutState {
	step: number;
	formData: CheckoutFormData;
	setStep: (step: number) => void;
	updateFormData: (data: any) => void;
	resetCheckout: () => void;
	orderResult: {
		orderNumber: string;
		isNewUser: boolean;
		tempPassword?: string | null;
	} | null;
	setOrderResult: (result: any) => void;
}

const initialFormData: CheckoutFormData = {
	email: '',
	phone: '',
	name: '',
	storeId: null,
	pickupStoreName: '',
	pickupAddress: '',
	couponCode: null,
	notes: '',
	couponDiscount: 0,
};

export const useCheckoutStore = create<CheckoutState>()(
	persist(
		(set) => ({
			step: 1,
			formData: initialFormData,
			orderResult: null,
			setStep: (step) => set({ step }),
			updateFormData: (data) =>
				set((state) => ({
					formData: { ...state.formData, ...data },
				})),
			setOrderResult: (result) => set({ orderResult: result }),
			resetCheckout: () =>
				set({
					step: 1,
					formData: initialFormData,
					orderResult: null,
				}),
		}),
		{ name: 'inkari-checkout-storage' },
	),
);
