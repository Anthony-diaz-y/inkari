'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Toaster } from 'sonner';
import { getLayoutClasses } from './styles';
import { LayoutProps } from './types';
import Header from '../Header/Header';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

export const Layout: React.FC<LayoutProps> = ({ children, user }) => {
	const queryClient = new QueryClient();
	const pathname = usePathname();
	const isAdmin = pathname?.startsWith('/admin') ?? false;
	const isAuth = pathname?.startsWith('/auth') ?? false;
	return (
		<QueryClientProvider client={queryClient}>
			<div className={getLayoutClasses()}>
				{!isAdmin && !isAuth ? <Header user={user} /> : null}
				<main>{children}</main>
				<Toaster />
			</div>
		</QueryClientProvider>
	);
};
