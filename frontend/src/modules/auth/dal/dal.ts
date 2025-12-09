// Data Access Layer
import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { UserSchema } from '../schemas';
import { cache } from 'react';

export const verifySession = cache(async () => {
	const token = (await cookies()).get('INKARI_TOKEN')?.value;
	if (!token) {
	}

	const url = `${process.env.API_URL}/auth/user`;
	const req = await fetch(url, {
		headers: {
			Authorization: `Bearer ${token}`,
		},
	});

	const session = await req.json();
	const result = UserSchema.safeParse(session);
	console.log({ session, result });

	if (!result.success) {
	}

	return {
		user: result.data,
		isAuth: true,
	};
});
