import Link from 'next/link';
import { ArrowLeft, ShoppingCart } from 'lucide-react';

export default function CartContainer() {
	const isEmpty = true;

	return (
		<div className="min-h-screen bg-white flex flex-col">
			<div className="flex items-center p-4 border-b border-gray-100">
				<Link href="/ecommerce/menu" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
					<ArrowLeft className="w-6 h-6 text-gray-700" />
				</Link>
				<h1 className="flex-1 text-center text-3xl font-bold text-gray-800 pr-10 font-poppins">Carrito</h1>
			</div>

			{/* Main Content */}
			<main className="mt-10 flex flex-col items-center justify-center px-6 text-center">
				{isEmpty ? (
					<div className="max-w-md animate-in fade-in zoom-in duration-300">
						<div className="mb-8 flex justify-center">
							<ShoppingCart size={120} />
						</div>

						<h2 className="text-2xl font-bold text-gray-800 mb-3">Comienza tu próximo pedido</h2>

						<p className="text-gray-600 mb-8 leading-relaxed">
							Agrega alguna bebida o alimento favorito y aparecerán aquí. Tendrás las oportunidades de revisar antes de realizar
							el pago.
						</p>

						<Link href={`/ecommerce/menu`}>
							<button className="bg-primary hover:bg-primary/95 cursor-pointer text-white font-bold py-3 px-8 rounded-full transition-all shadow-sm active:scale-95">
								Haz tu pedido
							</button>
						</Link>
						<Link href={`/ecommerce/checkout`} className="ml-4">
							<button className="bg-primary hover:bg-primary/95 cursor-pointer text-white font-bold py-3 px-8 rounded-full transition-all shadow-sm active:scale-95">
								Pagar
							</button>
						</Link>
					</div>
				) : (
					<div>{/* Aquí irían los items del carrito */}</div>
				)}
			</main>
		</div>
	);
}
