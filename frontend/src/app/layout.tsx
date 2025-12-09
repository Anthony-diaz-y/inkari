import { verifySession } from '@/modules/auth/dal/dal';
import { Layout } from '@/shared/ui/Layout/Layout';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin'],
});

const geistMono = Geist_Mono({
	variable: '--font-geist-mono',
	subsets: ['latin'],
});

export const metadata: Metadata = {
	title: 'Inkari - Tu Cafetería en Línea',
	description: 'Bienvenido a Inkari, tu cafetería en línea donde puedes explorar y ordenar tus bebidas favoritas con facilidad.',
};

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const { user } = await verifySession();
	return (
		<html lang="es">
			<body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
				<Layout user={user}>{children}</Layout>
			</body>
		</html>
	);
}
