import { verifySession } from '@/modules/auth/dal/dal';

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
	const { user } = await verifySession();
	return <div>{children}</div>;
}
