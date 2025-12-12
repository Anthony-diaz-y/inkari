import 'server-only';
import { cookies } from 'next/headers';
// import { redirect } from 'next/navigation'; // No lo usamos por ahora para no causar bucles infinitos
import { UserSchema } from '../schemas';
import { cache } from 'react';

export const verifySession = cache(async () => {
    // 1. Obtener cookie de forma segura
    const cookieStore = await cookies();
    const token = cookieStore.get('INKARI_TOKEN')?.value;

    // 2. Si no hay token, no perdemos tiempo haciendo fetch
    if (!token) {
        return { isAuth: false, user: null };
    }

    try {
        const url = `${process.env.API_URL}/auth/user`;
        
        const req = await fetch(url, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            cache: 'no-store', // IMPORTANTE: Evita que Next.js guarde en caché la sesión
        });

        // 3. Verificamos si el backend respondió con error (401, 403, 500)
        if (!req.ok) {
            return { isAuth: false, user: null };
        }

        const session = await req.json();

        // 4. Verificamos si el backend devolvió un objeto de error explícito
        if (session.error) {
             return { isAuth: false, user: null };
        }

        // 5. Normalizar confirmed si no existe
        const normalizedSession = {
          ...session,
          confirmed: session.confirmed ?? (session.status === "active"),
        };

        // 6. Validamos la estructura con Zod
        const result = UserSchema.safeParse(normalizedSession);

        if (!result.success) {
            return { isAuth: false, user: null };
        }

        // 6. ¡ÉXITO! Retornamos el usuario validado
        return {
            user: result.data,
            isAuth: true,
        };

    } catch (error) {
        return { isAuth: false, user: null };
    }
});