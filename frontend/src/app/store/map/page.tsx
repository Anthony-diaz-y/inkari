import { MapContainer } from '@/modules/store/container/MapContainer';

export const metadata = {
	title: 'Encuentra nuestra tienda - Inkari',
	description: 'Ubica la tienda Inkari más cercana a ti y descubre nuestros productos en persona.',
};

export default function StoreMapPage() {
	return <MapContainer />;
}
