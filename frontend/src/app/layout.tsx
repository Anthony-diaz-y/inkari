import { verifySession } from '@/modules/auth/dal/dal';
import { Layout } from '@/shared/ui/Layout/Layout';
import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import JsonLd from '@/shared/ui/JsonLd';

const poppins = Poppins({
	subsets: ['latin'],
	weight: ['300', '400', '500', '600', '700', '800', '900'],
	variable: '--font-poppins', // Definimos la variable CSS
});

export const metadata: Metadata = {
	title: {
		default: 'Inkari | Cafetería de Especialidad y Café Peruano',
		template: '%s | Inkari',
	},
	description:
		'Descubre Inkari, la mejor experiencia en café peruano de especialidad. Disfruta de nuestros granos seleccionados, postres artesanales y un ambiente único.',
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
		apple: '/apple-touch-icon.png',
	},
	keywords: ['Inkari', 'Café Peruano', 'Cafetería de especialidad Lima', 'Comprar café en línea'],
	alternates: {
		canonical: 'https://inkari.shop',
	},
	openGraph: {
		title: 'Inkari | Cafetería de Especialidad',
		description: 'El mejor café peruano en un solo lugar.',
		url: 'https://inkari.shop',
		siteName: 'Inkari',
		images: [
			{
				url: '/banner-auth.jpeg',
				width: 1200,
				height: 630,
			},
		],
		locale: 'es_PE',
		type: 'website',
	},
	verification: {
		google: '9V9pCy0pj4Tz9RR8Vj8JhDsY6za14iDEV6dfn_pVT8Y',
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
				<JsonLd />
				<Layout user={user}>{children}</Layout>
			</body>
		</html>
	);
}
