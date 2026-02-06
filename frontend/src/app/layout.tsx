import { verifySession } from '@/modules/auth/dal/dal';
import { Layout } from '@/shared/ui/Layout/Layout';
import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';

const poppins = Poppins({
	subsets: ['latin'],
	weight: ['300', '400', '500', '600', '700', '800', '900'],
	variable: '--font-poppins', // Definimos la variable CSS
});

export const metadata: Metadata = {
	title: 'Inkari - Tu Cafetería en Línea',
	description: 'Bienvenido a Inkari, tu cafetería en línea donde puedes explorar y ordenar tus bebidas favoritas con facilidad.',
	icons: {
		icon: [
			{
				url: '/logo-inkari.png',
				media: '(prefers-color-scheme: light)',
			},
			{
				url: '/inkari-logo.png',
				media: '(prefers-color-scheme: dark)',
			},
		],
		// Opcional: Apple touch icon si tienes uno
		apple: '/apple-touch-icon.png',
	},
};

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const { user } = await verifySession();
	return (
		<html lang="es">
			<body className={`${poppins.variable} antialiased`}>
				<Layout user={user}>{children}</Layout>
			</body>
		</html>
	);
}
