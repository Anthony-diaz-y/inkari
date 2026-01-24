'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';

export async function logoutUser() {
	const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.herirt.dev/api';

	try {
		const cookieStore = await cookies();
		const token = cookieStore.get('INKARI_TOKEN')?.value;

		if (token) {
			await fetch(`${API_URL}/auth/logout`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json',
				},
			});
		}
	} catch (error) {
		console.error('Error al avisar al backend del logout:', error);
	}

	const host = (await headers()).get('host') || '';
	let cookieDomain = undefined;

	if (process.env.NODE_ENV === 'production') {
		if (host.includes('herirt.dev')) {
			cookieDomain = '.herirt.dev';
		} else if (host.includes('inkari.shop')) {
			cookieDomain = '.inkari.shop';
		}
	}

	(await cookies()).set({
		name: 'INKARI_TOKEN',
		value: '',
		expires: new Date(0), // Expira inmediatamente
		path: '/',
		secure: true,
		sameSite: 'lax',
		...(cookieDomain && { domain: cookieDomain }),
	});

	redirect('/auth/login');
}
