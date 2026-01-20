import { StoreContainer } from '@/modules/store/container/StoreContainer';

export const metadata = {
	title: 'Nuestras tiendas - Inkari',
	description: 'Encuentra la tienda Inkari más cercana a ti y descubre nuestros productos en persona.',
};

export default function Store() {
	return <StoreContainer />;
}
