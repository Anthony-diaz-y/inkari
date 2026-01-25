export interface UserProfile {
	name: string;
	email: string;
	dni: string | null;
	phone: string | null;
	address: string | null;
	karis: number;
	isPrime: boolean;
	primeValidUntil: string | null;
	subscriptionStatus: 'active' | 'past_due' | 'canceled' | 'none';
}
