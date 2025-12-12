import { verifySession } from '@/modules/auth/dal/dal';
import { redirect } from 'next/navigation';
import { ReactNode } from 'react';

export default async function AdminLayout({ children }: { children: ReactNode }) {
	const { user, isAuth } = await verifySession();

	if (!isAuth || !user || user.role?.toLowerCase() !== 'admin') {
		redirect('/');
	}

	return <>{children}</>;
}
