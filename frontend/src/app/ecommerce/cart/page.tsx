import CartContainer from '@/modules/cart/container/CartContainer';

export const metadata = {
	title: 'Carrito de Compras - Inkari Cafetería',
	description: 'Revisa los artículos en tu carrito de compras en Inkari Cafetería y procede a realizar tu pedido.',
};

export default function Page() {
	return <CartContainer />;
}
