import { verifySession } from '@/modules/auth/dal/dal';
import { redirect } from 'next/navigation';
import { ReactNode } from 'react';

export default async function AdminLayout({ children }: { children: ReactNode }) {
	const { user } = await verifySession();

	if (!user || user.role?.toLowerCase() !== 'admin') {
		console.log({ user });
		redirect('/');
	}

	return <>{children}</>;
}
