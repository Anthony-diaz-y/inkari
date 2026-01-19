// src/modules/auth/actions/auth.actions.ts
'use server';
import { cookies } from 'next/headers';

export async function getTokenAction() {
	const cookieStore = await cookies();
	return (await cookieStore).get('INKARI_TOKEN')?.value || null;
}
