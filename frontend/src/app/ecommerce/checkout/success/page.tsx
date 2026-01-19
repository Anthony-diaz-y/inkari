import CheckoutSuccessPage from '@/modules/checkout/components/SuccessPage';

export const metadata = {
	title: 'Gracias por tu compra - Inkari',
	description: 'Tu pedido ha sido procesado exitosamente en Inkari',
};
export default function Page() {
	return <CheckoutSuccessPage />;
}
