import { User } from '@/modules/auth/schemas';

export interface LayoutProps {
	children: React.ReactNode;
	title?: string;
	user: User | undefined;
}
