'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Toaster } from 'sileo';
import { getLayoutClasses } from './styles';
import { LayoutProps } from './types';
import Header from '../Header/Header';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CookieBanner } from '../cookie-banner/CookieBanner';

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
				<CookieBanner />
				<Toaster
					position="top-center"
					options={{
						fill: 'black',
						styles: {
							title: 'text-white!',
							description: 'text-white/75!',
						},
						autopilot: {
							expand: 500,
							collapse: 3000,
						},
					}}
				/>
			</div>
		</QueryClientProvider>
	);
};
